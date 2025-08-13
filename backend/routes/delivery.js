const express = require('express');
const { body, validationResult } = require('express-validator');
const DeliveryRequest = require('../models/DeliveryRequest');
const Order = require('../models/Order');
const User = require('../models/User');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Get available delivery requests for delivery partner
router.get('/requests/available', 
  authenticate, 
  authorize('delivery_partner'),
  async (req, res) => {
    try {
      const { lat, lng, radius = 5 } = req.query;

      if (!lat || !lng) {
        return res.status(400).json({ 
          message: 'Current location (lat, lng) is required' 
        });
      }

      const deliveryPartner = await User.findById(req.user._id);
      
      if (!deliveryPartner.deliveryPartnerData.isAvailable) {
        return res.status(400).json({ 
          message: 'You are currently not available for deliveries' 
        });
      }

      // Find available delivery requests near the delivery partner
      const availableRequests = await DeliveryRequest.aggregate([
        {
          $match: {
            status: 'pending',
            assignedTo: { $exists: false }
          }
        },
        {
          $geoNear: {
            near: {
              type: 'Point',
              coordinates: [parseFloat(lng), parseFloat(lat)]
            },
            distanceField: 'distanceFromPartner',
            maxDistance: radius * 1000, // Convert km to meters
            spherical: true
          }
        },
        {
          $sort: { priority: -1, createdAt: 1 }
        },
        {
          $limit: 20
        },
        {
          $lookup: {
            from: 'orders',
            localField: 'order',
            foreignField: '_id',
            as: 'orderDetails'
          }
        },
        {
          $lookup: {
            from: 'cloudkitchens',
            localField: 'cloudKitchen',
            foreignField: '_id',
            as: 'kitchenDetails'
          }
        }
      ]);

      res.json({ availableRequests });

    } catch (error) {
      console.error('Error fetching available delivery requests:', error);
      res.status(500).json({ message: 'Server error fetching delivery requests' });
    }
  }
);

// Accept delivery request
router.post('/requests/:id/accept', 
  authenticate, 
  authorize('delivery_partner'),
  async (req, res) => {
    try {
      const deliveryPartner = await User.findById(req.user._id);
      
      if (!deliveryPartner.deliveryPartnerData.isAvailable) {
        return res.status(400).json({ 
          message: 'You are currently not available for deliveries' 
        });
      }

      const deliveryRequest = await DeliveryRequest.findOne({
        _id: req.params.id,
        status: 'pending',
        assignedTo: { $exists: false }
      });

      if (!deliveryRequest) {
        return res.status(404).json({ 
          message: 'Delivery request not found or already assigned' 
        });
      }

      // Assign delivery to partner
      deliveryRequest.assignedTo = req.user._id;
      deliveryRequest.updateStatus('accepted', 'Delivery accepted by partner');
      
      await deliveryRequest.save();

      // Update order with delivery partner
      await Order.findByIdAndUpdate(deliveryRequest.order, {
        deliveryPartner: req.user._id
      });

      // Update delivery partner availability
      await User.findByIdAndUpdate(req.user._id, {
        'deliveryPartnerData.isAvailable': false
      });

      // Emit real-time updates
      const io = req.app.get('io');
      if (io) {
        io.to(`order-${deliveryRequest.order}`).emit('delivery-assigned', {
          deliveryPartner: {
            name: deliveryPartner.name,
            phone: deliveryPartner.phone,
            vehicleType: deliveryPartner.deliveryPartnerData.vehicleType
          },
          estimatedArrival: new Date(Date.now() + 30 * 60000) // 30 minutes
        });
      }

      res.json({
        message: 'Delivery request accepted successfully',
        deliveryRequest: await deliveryRequest.populate(['order', 'cloudKitchen'])
      });

    } catch (error) {
      console.error('Error accepting delivery request:', error);
      res.status(500).json({ message: 'Server error accepting delivery request' });
    }
  }
);

// Get delivery partner's active deliveries
router.get('/my-deliveries', 
  authenticate, 
  authorize('delivery_partner'),
  async (req, res) => {
    try {
      const { status, page = 1, limit = 10 } = req.query;

      let query = { assignedTo: req.user._id };
      
      if (status) {
        query.status = status;
      } else {
        // Default to active deliveries
        query.status = { 
          $in: ['accepted', 'heading_to_pickup', 'at_pickup', 'picked_up', 'heading_to_delivery', 'at_delivery'] 
        };
      }

      const deliveries = await DeliveryRequest.find(query)
        .populate({
          path: 'order',
          populate: {
            path: 'customer',
            select: 'name phone'
          }
        })
        .populate('cloudKitchen', 'name address contactInfo')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit));

      const total = await DeliveryRequest.countDocuments(query);

      res.json({
        deliveries,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });

    } catch (error) {
      console.error('Error fetching delivery partner deliveries:', error);
      res.status(500).json({ message: 'Server error fetching deliveries' });
    }
  }
);

// Update delivery status
router.put('/requests/:id/status', 
  authenticate, 
  authorize('delivery_partner'),
  [
    body('status').isIn([
      'heading_to_pickup', 'at_pickup', 'picked_up', 
      'heading_to_delivery', 'at_delivery', 'delivered', 'failed'
    ]).withMessage('Invalid status'),
    body('note').optional().isLength({ max: 500 }).withMessage('Note too long'),
    body('location.lat').optional().isNumeric().withMessage('Invalid latitude'),
    body('location.lng').optional().isNumeric().withMessage('Invalid longitude')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { status, note, location, deliveryCode } = req.body;

      const deliveryRequest = await DeliveryRequest.findOne({
        _id: req.params.id,
        assignedTo: req.user._id
      });

      if (!deliveryRequest) {
        return res.status(404).json({ 
          message: 'Delivery request not found or not assigned to you' 
        });
      }

      // Update delivery status
      deliveryRequest.updateStatus(status, note || '', location);

      // Update location if provided
      if (location && location.lat && location.lng) {
        deliveryRequest.updateLocation(location.lat, location.lng);
      }

      // Handle specific status updates
      if (status === 'delivered') {
        if (deliveryCode && deliveryCode !== deliveryRequest.verification.deliveryCode) {
          return res.status(400).json({ message: 'Invalid delivery code' });
        }

        // Update order status
        await Order.findByIdAndUpdate(deliveryRequest.order, {
          $set: { status: 'delivered' },
          $push: {
            statusHistory: {
              status: 'delivered',
              timestamp: new Date(),
              note: 'Order delivered successfully',
              updatedBy: req.user._id
            }
          },
          'timing.deliveredAt': new Date()
        });

        // Update delivery partner stats
        await User.findByIdAndUpdate(req.user._id, {
          $inc: { 
            'deliveryPartnerData.totalDeliveries': 1,
            'deliveryPartnerData.earnings.today': deliveryRequest.pricing.total,
            'deliveryPartnerData.earnings.total': deliveryRequest.pricing.total
          },
          'deliveryPartnerData.isAvailable': true // Make available again
        });

      } else if (status === 'failed') {
        // Handle failed delivery
        await Order.findByIdAndUpdate(deliveryRequest.order, {
          status: 'cancelled',
          $push: {
            statusHistory: {
              status: 'cancelled',
              timestamp: new Date(),
              note: 'Delivery failed: ' + (note || ''),
              updatedBy: req.user._id
            }
          }
        });

        // Make delivery partner available again
        await User.findByIdAndUpdate(req.user._id, {
          'deliveryPartnerData.isAvailable': true
        });
      }

      await deliveryRequest.save();

      // Emit real-time updates
      const io = req.app.get('io');
      if (io) {
        io.to(`order-${deliveryRequest.order}`).emit('delivery-status-update', {
          status,
          location,
          timestamp: new Date(),
          note
        });
      }

      res.json({
        message: 'Delivery status updated successfully',
        deliveryRequest
      });

    } catch (error) {
      console.error('Error updating delivery status:', error);
      res.status(500).json({ message: 'Server error updating delivery status' });
    }
  }
);

// Get delivery partner earnings
router.get('/earnings', 
  authenticate, 
  authorize('delivery_partner'),
  async (req, res) => {
    try {
      const { period = 'today' } = req.query;
      
      let startDate;
      const endDate = new Date();

      switch (period) {
        case 'today':
          startDate = new Date();
          startDate.setHours(0, 0, 0, 0);
          break;
        case 'week':
          startDate = new Date();
          startDate.setDate(startDate.getDate() - 7);
          break;
        case 'month':
          startDate = new Date();
          startDate.setMonth(startDate.getMonth() - 1);
          break;
        default:
          startDate = new Date();
          startDate.setHours(0, 0, 0, 0);
      }

      const deliveries = await DeliveryRequest.find({
        assignedTo: req.user._id,
        status: 'delivered',
        'timing.deliveredAt': { $gte: startDate, $lte: endDate }
      });

      const totalEarnings = deliveries.reduce((sum, delivery) => sum + delivery.pricing.total, 0);
      const totalTips = deliveries.reduce((sum, delivery) => sum + (delivery.pricing.tip || 0), 0);
      const totalDeliveries = deliveries.length;

      const user = await User.findById(req.user._id);
      const overallStats = user.deliveryPartnerData.earnings || {};

      res.json({
        period,
        earnings: {
          total: totalEarnings,
          tips: totalTips,
          base: totalEarnings - totalTips,
          deliveries: totalDeliveries,
          averagePerDelivery: totalDeliveries > 0 ? totalEarnings / totalDeliveries : 0
        },
        overallStats,
        deliveries
      });

    } catch (error) {
      console.error('Error fetching delivery earnings:', error);
      res.status(500).json({ message: 'Server error fetching earnings' });
    }
  }
);

// Update delivery partner location
router.put('/location', 
  authenticate, 
  authorize('delivery_partner'),
  [
    body('lat').isNumeric().withMessage('Latitude is required'),
    body('lng').isNumeric().withMessage('Longitude is required')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { lat, lng } = req.body;

      await User.findByIdAndUpdate(req.user._id, {
        'deliveryPartnerData.currentLocation': { lat, lng }
      });

      // Update location in active delivery requests
      await DeliveryRequest.updateMany(
        { 
          assignedTo: req.user._id, 
          status: { $in: ['accepted', 'heading_to_pickup', 'picked_up', 'heading_to_delivery'] }
        },
        {
          $set: {
            'currentLocation.lat': lat,
            'currentLocation.lng': lng,
            'currentLocation.lastUpdated': new Date()
          },
          $push: {
            trackingHistory: {
              lat,
              lng,
              timestamp: new Date()
            }
          }
        }
      );

      res.json({ message: 'Location updated successfully' });

    } catch (error) {
      console.error('Error updating delivery partner location:', error);
      res.status(500).json({ message: 'Server error updating location' });
    }
  }
);

// Get nearby orders for delivery partners
router.get('/nearby-orders', 
  authenticate, 
  authorize('delivery_partner'),
  async (req, res) => {
    try {
      const { lat, lng, radius = 10 } = req.query;

      if (!lat || !lng) {
        return res.status(400).json({ 
          message: 'Current location (lat, lng) is required' 
        });
      }

      // Find orders that are ready for pickup and within radius
      const nearbyOrders = await DeliveryRequest.aggregate([
        {
          $match: {
            status: 'pending',
            assignedTo: { $exists: false }
          }
        },
        {
          $geoNear: {
            near: {
              type: 'Point',
              coordinates: [parseFloat(lng), parseFloat(lat)]
            },
            distanceField: 'distance',
            maxDistance: radius * 1000,
            spherical: true
          }
        },
        {
          $lookup: {
            from: 'orders',
            localField: 'order',
            foreignField: '_id',
            as: 'orderDetails'
          }
        },
        {
          $lookup: {
            from: 'cloudkitchens',
            localField: 'cloudKitchen',
            foreignField: '_id',
            as: 'kitchenDetails'
          }
        },
        {
          $sort: { priority: -1, 'pricing.total': -1, createdAt: 1 }
        },
        {
          $limit: 15
        }
      ]);

      res.json({ nearbyOrders });

    } catch (error) {
      console.error('Error fetching nearby orders:', error);
      res.status(500).json({ message: 'Server error fetching nearby orders' });
    }
  }
);

module.exports = router;
