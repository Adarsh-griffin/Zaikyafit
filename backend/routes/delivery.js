const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const DeliveryRequest = require('../models/DeliveryRequest');
const User = require('../models/User');
const CloudKitchen = require('../models/CloudKitchen');
const { authenticate } = require('../middleware/auth');
const { calculateDistance, findNearbyKitchens } = require('../utils/geolocation');

// GET /api/delivery/available-deliveries - Get available delivery requests for delivery partners
router.get('/available-deliveries', authMiddleware, async (req, res) => {
  try {
    const deliveryPartnerId = req.user.id;
    const { lat, lng, radius = 10 } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        message: 'Location coordinates are required'
      });
    }

    // Find orders that need delivery partners
    const availableOrders = await Order.find({
      status: 'ready',
      deliveryPartnerId: null,
      type: 'chef'
    })
    .populate('cloudKitchenId', 'name address contactInfo')
    .populate('userId', 'name phone')
    .sort({ createdAt: 1 }); // Oldest first

    // Filter orders by distance and add distance info
    const nearbyOrders = [];
    const customerLat = parseFloat(lat);
    const customerLng = parseFloat(lng);
    const maxRadius = parseFloat(radius);

    for (const order of availableOrders) {
      if (order.cloudKitchenId && order.cloudKitchenId.address.coordinates) {
        const kitchenCoords = order.cloudKitchenId.address.coordinates;
        const distanceToKitchen = calculateDistance(
          customerLat, customerLng,
          kitchenCoords.lat, kitchenCoords.lng
        );

        if (distanceToKitchen <= maxRadius) {
          // Estimate delivery distance (kitchen to customer)
          let deliveryDistance = 5; // Default 5km if customer coords not available
          if (order.customerLocation && order.customerLocation.coordinates) {
            deliveryDistance = calculateDistance(
              kitchenCoords.lat, kitchenCoords.lng,
              order.customerLocation.coordinates.lat,
              order.customerLocation.coordinates.lng
            );
          }

          nearbyOrders.push({
            ...order.toObject(),
            distanceToKitchen: parseFloat(distanceToKitchen.toFixed(2)),
            deliveryDistance: parseFloat(deliveryDistance.toFixed(2)),
            estimatedEarnings: calculateDeliveryEarnings(deliveryDistance, order.finalPrice || order.estimatedPrice),
            estimatedTime: Math.round(deliveryDistance * 3 + 10) // 3 min/km + 10 min buffer
          });
        }
      }
    }

    // Sort by earnings potential and distance
    nearbyOrders.sort((a, b) => {
      const aScore = a.estimatedEarnings - (a.distanceToKitchen * 2);
      const bScore = b.estimatedEarnings - (b.distanceToKitchen * 2);
      return bScore - aScore;
    });

    res.json({
      success: true,
      orders: nearbyOrders,
      count: nearbyOrders.length
    });

  } catch (error) {
    console.error('Get available deliveries error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch available deliveries',
      error: error.message
    });
  }
});

// POST /api/delivery/accept-delivery - Accept a delivery request
router.post('/accept-delivery', authMiddleware, async (req, res) => {
  try {
    const deliveryPartnerId = req.user.id;
    const { orderId, currentLocation } = req.body;

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: 'Order ID is required'
      });
    }

    // Find the order
    const order = await Order.findById(orderId)
      .populate('cloudKitchenId')
      .populate('userId');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (order.status !== 'ready') {
      return res.status(400).json({
        success: false,
        message: 'Order is not ready for pickup'
      });
    }

    if (order.deliveryPartnerId) {
      return res.status(400).json({
        success: false,
        message: 'Order already assigned to another delivery partner'
      });
    }

    // Assign delivery partner to order
    order.deliveryPartnerId = deliveryPartnerId;
    order.status = 'picked_up';
    order.pickedUpAt = new Date();

    // Create delivery request entry
    const deliveryRequest = new DeliveryRequest({
      orderId: order._id,
      deliveryPartnerId,
      cloudKitchenId: order.cloudKitchenId._id,
      customerId: order.userId._id,
      pickupLocation: {
        address: `${order.cloudKitchenId.address.street}, ${order.cloudKitchenId.address.city}`,
        coordinates: order.cloudKitchenId.address.coordinates
      },
      deliveryLocation: {
        address: order.deliveryAddress,
        coordinates: order.customerLocation?.coordinates || null
      },
      currentLocation: currentLocation || null,
      status: 'picked_up',
      estimatedDeliveryTime: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes from now
      acceptedAt: new Date()
    });

    await Promise.all([order.save(), deliveryRequest.save()]);

    // Notify customer and kitchen via Socket.IO
    const io = req.app.get('io');
    if (io) {
      // Notify customer
      io.to(`user-${order.userId._id}`).emit('delivery-assigned', {
        orderId: order._id,
        deliveryPartner: {
          id: deliveryPartnerId,
          name: req.user.name || 'Delivery Partner'
        },
        estimatedDeliveryTime: deliveryRequest.estimatedDeliveryTime
      });

      // Notify kitchen
      io.to(`kitchen-${order.cloudKitchenId._id}`).emit('order-picked-up', {
        orderId: order._id,
        deliveryPartner: {
          id: deliveryPartnerId,
          name: req.user.name || 'Delivery Partner'
        }
      });
    }

    res.json({
      success: true,
      message: 'Delivery accepted successfully!',
      order,
      deliveryRequest
    });

  } catch (error) {
    console.error('Accept delivery error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to accept delivery',
      error: error.message
    });
  }
});

// GET /api/delivery/my-deliveries - Get delivery partner's current and past deliveries
router.get('/my-deliveries', authMiddleware, async (req, res) => {
  try {
    const deliveryPartnerId = req.user.id;
    const { status, page = 1, limit = 10 } = req.query;

    const filter = { deliveryPartnerId };
    if (status) filter.status = status;

    const deliveries = await DeliveryRequest.find(filter)
      .populate({
        path: 'orderId',
        populate: {
          path: 'userId cloudKitchenId',
          select: 'name phone address contactInfo'
        }
      })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await DeliveryRequest.countDocuments(filter);

    res.json({
      success: true,
      deliveries,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get my deliveries error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch deliveries',
      error: error.message
    });
  }
});

// PUT /api/delivery/:deliveryId/update-location - Update delivery partner location
router.put('/:deliveryId/update-location', authMiddleware, async (req, res) => {
  try {
    const { deliveryId } = req.params;
    const { currentLocation } = req.body;
    const deliveryPartnerId = req.user.id;

    if (!currentLocation || !currentLocation.lat || !currentLocation.lng) {
      return res.status(400).json({
        success: false,
        message: 'Valid location coordinates are required'
      });
    }

    const deliveryRequest = await DeliveryRequest.findOne({
      _id: deliveryId,
      deliveryPartnerId
    }).populate('orderId');

    if (!deliveryRequest) {
      return res.status(404).json({
        success: false,
        message: 'Delivery request not found'
      });
    }

    // Update location
    deliveryRequest.currentLocation = currentLocation;
    deliveryRequest.locationUpdatedAt = new Date();

    // Calculate distance to delivery location if available
    if (deliveryRequest.deliveryLocation.coordinates) {
      const distanceToDelivery = calculateDistance(
        currentLocation.lat, currentLocation.lng,
        deliveryRequest.deliveryLocation.coordinates.lat,
        deliveryRequest.deliveryLocation.coordinates.lng
      );
      
      // Update ETA based on distance
      const estimatedMinutes = Math.round(distanceToDelivery * 3); // 3 min per km
      deliveryRequest.estimatedDeliveryTime = new Date(Date.now() + estimatedMinutes * 60 * 1000);
    }

    await deliveryRequest.save();

    // Notify customer of location update
    const io = req.app.get('io');
    if (io && deliveryRequest.orderId) {
      io.to(`user-${deliveryRequest.customerId}`).emit('delivery-location-update', {
        orderId: deliveryRequest.orderId._id,
        deliveryPartnerId,
        currentLocation,
        estimatedDeliveryTime: deliveryRequest.estimatedDeliveryTime
      });
    }

    res.json({
      success: true,
      message: 'Location updated successfully',
      deliveryRequest
    });

  } catch (error) {
    console.error('Update delivery location error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update location',
      error: error.message
    });
  }
});

// PUT /api/delivery/:deliveryId/complete - Mark delivery as completed
router.put('/:deliveryId/complete', authMiddleware, async (req, res) => {
  try {
    const { deliveryId } = req.params;
    const { deliveryProof } = req.body; // Optional: photo or signature
    const deliveryPartnerId = req.user.id;

    const deliveryRequest = await DeliveryRequest.findOne({
      _id: deliveryId,
      deliveryPartnerId
    }).populate('orderId');

    if (!deliveryRequest) {
      return res.status(404).json({
        success: false,
        message: 'Delivery request not found'
      });
    }

    if (deliveryRequest.status === 'delivered') {
      return res.status(400).json({
        success: false,
        message: 'Delivery already completed'
      });
    }

    // Update delivery request
    deliveryRequest.status = 'delivered';
    deliveryRequest.deliveredAt = new Date();
    if (deliveryProof) {
      deliveryRequest.deliveryProof = deliveryProof;
    }

    // Update order status
    const order = await Order.findById(deliveryRequest.orderId._id);
    if (order) {
      order.status = 'delivered';
      order.deliveredAt = new Date();
      await order.save();
    }

    await deliveryRequest.save();

    // Calculate earnings
    const earnings = calculateDeliveryEarnings(
      deliveryRequest.distance || 5,
      order?.finalPrice || order?.estimatedPrice || 0
    );

    // Notify customer and kitchen
    const io = req.app.get('io');
    if (io) {
      // Notify customer
      io.to(`user-${deliveryRequest.customerId}`).emit('order-delivered', {
        orderId: deliveryRequest.orderId._id,
        deliveredAt: deliveryRequest.deliveredAt
      });

      // Notify kitchen
      io.to(`kitchen-${deliveryRequest.cloudKitchenId}`).emit('delivery-completed', {
        orderId: deliveryRequest.orderId._id,
        deliveredAt: deliveryRequest.deliveredAt
      });
    }

    res.json({
      success: true,
      message: 'Delivery completed successfully!',
      deliveryRequest,
      earnings
    });

  } catch (error) {
    console.error('Complete delivery error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to complete delivery',
      error: error.message
    });
  }
});

// Helper function to calculate delivery earnings
function calculateDeliveryEarnings(distance, orderValue) {
  const baseEarning = 40; // Base earning per delivery
  const perKmRate = 8; // ₹8 per km
  const incentive = orderValue > 500 ? 20 : 0; // Bonus for high-value orders
  
  return Math.round(baseEarning + (distance * perKmRate) + incentive);
}

// GET /api/delivery/earnings - Get delivery partner earnings summary
router.get('/earnings', authMiddleware, async (req, res) => {
  try {
    const deliveryPartnerId = req.user.id;
    const { startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.deliveredAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const deliveries = await DeliveryRequest.find({
      deliveryPartnerId,
      status: 'delivered',
      ...dateFilter
    }).populate('orderId', 'finalPrice estimatedPrice');

    let totalEarnings = 0;
    let totalDeliveries = deliveries.length;
    let totalDistance = 0;

    deliveries.forEach(delivery => {
      const orderValue = delivery.orderId?.finalPrice || delivery.orderId?.estimatedPrice || 0;
      const distance = delivery.distance || 5;
      totalDistance += distance;
      totalEarnings += calculateDeliveryEarnings(distance, orderValue);
    });

    res.json({
      success: true,
      earnings: {
        total: totalEarnings,
        deliveries: totalDeliveries,
        distance: parseFloat(totalDistance.toFixed(2)),
        averagePerDelivery: totalDeliveries > 0 ? Math.round(totalEarnings / totalDeliveries) : 0,
        period: { startDate, endDate }
      }
    });

  } catch (error) {
    console.error('Get earnings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch earnings',
      error: error.message
    });
  }
});

module.exports = router;
