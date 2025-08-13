const express = require('express');
const { body, validationResult } = require('express-validator');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const CloudKitchen = require('../models/CloudKitchen');
const DeliveryRequest = require('../models/DeliveryRequest');
const User = require('../models/User');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Create new order
router.post('/', 
  authenticate, 
  authorize('customer'),
  [
    body('cloudKitchen').isMongoId().withMessage('Valid cloud kitchen ID is required'),
    body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
    body('items.*.menuItem').isMongoId().withMessage('Valid menu item ID is required'),
    body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
    body('deliveryAddress.street').notEmpty().withMessage('Delivery street is required'),
    body('deliveryAddress.city').notEmpty().withMessage('Delivery city is required'),
    body('deliveryAddress.pincode').notEmpty().withMessage('Delivery pincode is required'),
    body('payment.method').isIn(['cash', 'online', 'wallet']).withMessage('Invalid payment method')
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

      const { cloudKitchen, items, deliveryAddress, payment, customerNotes, isChefRequest, chefRequestDetails } = req.body;

      // Verify cloud kitchen exists and delivers to this area
      const kitchen = await CloudKitchen.findOne({
        _id: cloudKitchen,
        isActive: true,
        isVerified: true
      });

      if (!kitchen) {
        return res.status(404).json({ message: 'Cloud kitchen not found or not available' });
      }

      // Check if delivery is available to this pincode
      if (!kitchen.isDeliveryAvailable(deliveryAddress.pincode)) {
        return res.status(400).json({ 
          message: 'Delivery not available to this location' 
        });
      }

      // Validate and calculate order items
      let subtotal = 0;
      const orderItems = [];

      for (const item of items) {
        const menuItem = await MenuItem.findOne({
          _id: item.menuItem,
          cloudKitchen: cloudKitchen,
          isActive: true,
          'availability.isAvailable': true
        });

        if (!menuItem) {
          return res.status(400).json({ 
            message: `Menu item ${item.menuItem} not found or not available` 
          });
        }

        if (!menuItem.isCurrentlyAvailable()) {
          return res.status(400).json({ 
            message: `${menuItem.name} is currently not available` 
          });
        }

        const itemPrice = menuItem.calculatePrice(item.customizations || []);
        const totalPrice = itemPrice * item.quantity;

        orderItems.push({
          menuItem: item.menuItem,
          quantity: item.quantity,
          customizations: item.customizations || [],
          itemPrice,
          totalPrice,
          specialInstructions: item.specialInstructions || ''
        });

        subtotal += totalPrice;
      }

      // Calculate pricing
      const deliveryFee = kitchen.getDeliveryFeeForPincode(deliveryAddress.pincode) || 0;
      const platformFee = Math.round(subtotal * 0.02); // 2% platform fee
      const gst = Math.round((subtotal + deliveryFee + platformFee) * 0.05); // 5% GST
      const total = subtotal + deliveryFee + platformFee + gst;

      // Create order
      const order = new Order({
        customer: req.user._id,
        cloudKitchen,
        items: orderItems,
        pricing: {
          subtotal,
          deliveryFee,
          platformFee,
          gst,
          total
        },
        deliveryAddress,
        payment,
        customerNotes: customerNotes || '',
        isChefRequest: isChefRequest || false,
        chefRequestDetails: isChefRequest ? chefRequestDetails : undefined
      });

      await order.save();

      // Update user's total orders
      await User.findByIdAndUpdate(req.user._id, {
        $inc: { totalOrders: 1 }
      });

      // Update kitchen metrics
      await CloudKitchen.findByIdAndUpdate(cloudKitchen, {
        $inc: { 'metrics.totalOrders': 1 }
      });

      // Emit real-time notification to kitchen
      const io = req.app.get('io');
      if (io) {
        io.to(`kitchen-${cloudKitchen}`).emit('new-order', {
          orderId: order._id,
          orderNumber: order.orderNumber,
          customer: req.user.name,
          items: orderItems.length,
          total: order.pricing.total
        });
      }

      res.status(201).json({
        message: 'Order placed successfully',
        order: await order.populate(['customer', 'cloudKitchen', 'items.menuItem'])
      });

    } catch (error) {
      console.error('Error creating order:', error);
      res.status(500).json({ message: 'Server error creating order' });
    }
  }
);

// Get user's orders
router.get('/my-orders', authenticate, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    let query = { customer: req.user._id };
    if (status) {
      query.status = status;
    }

    const orders = await Order.find(query)
      .populate('cloudKitchen', 'name address.city rating')
      .populate('items.menuItem', 'name images')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Order.countDocuments(query);

    res.json({
      orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching user orders:', error);
    res.status(500).json({ message: 'Server error fetching orders' });
  }
});

// Get order by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    let query = { _id: req.params.id };

    // Add authorization based on user type
    if (req.user.userType === 'customer') {
      query.customer = req.user._id;
    } else if (req.user.userType === 'cloud_kitchen') {
      const kitchen = await CloudKitchen.findOne({ owner: req.user._id });
      if (kitchen) {
        query.cloudKitchen = kitchen._id;
      } else {
        return res.status(403).json({ message: 'Unauthorized' });
      }
    } else if (req.user.userType === 'delivery_partner') {
      query.deliveryPartner = req.user._id;
    }

    const order = await Order.findOne(query)
      .populate('customer', 'name phone')
      .populate('cloudKitchen', 'name address contactInfo')
      .populate('items.menuItem', 'name images')
      .populate('deliveryPartner', 'name phone deliveryPartnerData.vehicleType');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json({ order });

  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ message: 'Server error fetching order' });
  }
});

// Update order status (for cloud kitchen)
router.put('/:id/status', 
  authenticate, 
  authorize('cloud_kitchen'),
  [
    body('status').isIn([
      'confirmed', 'preparing', 'ready', 'cancelled', 'rejected'
    ]).withMessage('Invalid status'),
    body('note').optional().isLength({ max: 500 }).withMessage('Note too long')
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

      const { status, note, estimatedTime } = req.body;

      // Verify kitchen owns this order
      const kitchen = await CloudKitchen.findOne({ owner: req.user._id });
      if (!kitchen) {
        return res.status(403).json({ message: 'Cloud kitchen not found' });
      }

      const order = await Order.findOne({
        _id: req.params.id,
        cloudKitchen: kitchen._id
      });

      if (!order) {
        return res.status(404).json({ message: 'Order not found' });
      }

      // Update order status
      order.updateStatus(status, note || '', req.user._id);

      if (estimatedTime) {
        order.timing.estimatedDeliveryTime = new Date(Date.now() + estimatedTime * 60000);
      }

      await order.save();

      // If order is ready, create delivery request
      if (status === 'ready') {
        await createDeliveryRequest(order, kitchen);
      }

      // Update kitchen metrics
      if (status === 'cancelled' || status === 'rejected') {
        await CloudKitchen.findByIdAndUpdate(kitchen._id, {
          $inc: { 'metrics.cancelledOrders': 1 }
        });
      } else if (status === 'confirmed') {
        await CloudKitchen.findByIdAndUpdate(kitchen._id, {
          $inc: { 'metrics.completedOrders': 1 }
        });
      }

      // Emit real-time update
      const io = req.app.get('io');
      if (io) {
        io.to(`order-${order._id}`).emit('order-status-update', {
          orderId: order._id,
          status: order.status,
          note: note || '',
          timestamp: new Date()
        });
      }

      res.json({
        message: 'Order status updated successfully',
        order
      });

    } catch (error) {
      console.error('Error updating order status:', error);
      res.status(500).json({ message: 'Server error updating order status' });
    }
  }
);

// Cancel order (for customer)
router.put('/:id/cancel', 
  authenticate, 
  authorize('customer'),
  [
    body('reason').notEmpty().withMessage('Cancellation reason is required')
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

      const { reason } = req.body;

      const order = await Order.findOne({
        _id: req.params.id,
        customer: req.user._id
      });

      if (!order) {
        return res.status(404).json({ message: 'Order not found' });
      }

      if (!order.canBeCancelled()) {
        return res.status(400).json({ 
          message: 'Order cannot be cancelled at this stage' 
        });
      }

      // Calculate refund amount
      const refundAmount = order.calculateRefundAmount();

      order.updateStatus('cancelled', `Cancelled by customer: ${reason}`, req.user._id);
      order.cancellation = {
        reason,
        cancelledBy: 'customer',
        cancelledAt: new Date(),
        refundEligible: refundAmount > 0,
        cancellationCharge: order.pricing.total - refundAmount
      };

      await order.save();

      // Emit real-time update
      const io = req.app.get('io');
      if (io) {
        io.to(`kitchen-${order.cloudKitchen}`).emit('order-cancelled', {
          orderId: order._id,
          orderNumber: order.orderNumber,
          reason
        });
      }

      res.json({
        message: 'Order cancelled successfully',
        refundAmount,
        order
      });

    } catch (error) {
      console.error('Error cancelling order:', error);
      res.status(500).json({ message: 'Server error cancelling order' });
    }
  }
);

// Rate order
router.post('/:id/rating', 
  authenticate, 
  authorize('customer'),
  [
    body('food.rating').isInt({ min: 1, max: 5 }).withMessage('Food rating must be between 1-5'),
    body('delivery.rating').optional().isInt({ min: 1, max: 5 }).withMessage('Delivery rating must be between 1-5'),
    body('overall.rating').isInt({ min: 1, max: 5 }).withMessage('Overall rating must be between 1-5')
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

      const order = await Order.findOne({
        _id: req.params.id,
        customer: req.user._id,
        status: 'delivered'
      });

      if (!order) {
        return res.status(404).json({ 
          message: 'Order not found or not eligible for rating' 
        });
      }

      if (order.rating.ratedAt) {
        return res.status(400).json({ message: 'Order already rated' });
      }

      order.rating = {
        ...req.body,
        ratedAt: new Date()
      };

      await order.save();

      // Update cloud kitchen rating
      const kitchen = await CloudKitchen.findById(order.cloudKitchen);
      if (kitchen) {
        kitchen.updateRating(req.body.overall.rating);
        await kitchen.save();
      }

      // Update delivery partner rating if applicable
      if (order.deliveryPartner && req.body.delivery?.rating) {
        const deliveryPartner = await User.findById(order.deliveryPartner);
        if (deliveryPartner) {
          const currentRating = deliveryPartner.deliveryPartnerData.rating || 0;
          const totalDeliveries = deliveryPartner.deliveryPartnerData.totalDeliveries || 0;
          const newRating = ((currentRating * totalDeliveries) + req.body.delivery.rating) / (totalDeliveries + 1);
          
          await User.findByIdAndUpdate(order.deliveryPartner, {
            'deliveryPartnerData.rating': Number(newRating.toFixed(1))
          });
        }
      }

      res.json({
        message: 'Rating submitted successfully',
        rating: order.rating
      });

    } catch (error) {
      console.error('Error submitting rating:', error);
      res.status(500).json({ message: 'Server error submitting rating' });
    }
  }
);

// Helper function to create delivery request
async function createDeliveryRequest(order, kitchen) {
  try {
    const deliveryRequest = new DeliveryRequest({
      order: order._id,
      cloudKitchen: kitchen._id,
      pickupLocation: {
        address: kitchen.address,
        coordinates: kitchen.address.coordinates,
        contactPerson: kitchen.contactInfo.phone,
        contactPhone: kitchen.contactInfo.phone
      },
      deliveryLocation: {
        address: order.deliveryAddress,
        coordinates: order.deliveryAddress.coordinates,
        contactPerson: order.deliveryAddress.contactPerson || order.customer.name,
        contactPhone: order.deliveryAddress.contactPhone || order.customer.phone
      },
      pricing: {
        baseFee: 20,
        total: order.pricing.deliveryFee
      },
      packageInfo: {
        itemCount: order.items.length,
        temperatureRequirement: 'hot'
      }
    });

    await deliveryRequest.save();

    // Emit to nearby delivery partners
    const io = req.app.get('io');
    if (io) {
      io.emit('new-delivery-request', {
        requestId: deliveryRequest._id,
        orderId: order._id,
        pickup: kitchen.address,
        delivery: order.deliveryAddress,
        fee: order.pricing.deliveryFee
      });
    }

  } catch (error) {
    console.error('Error creating delivery request:', error);
  }
}

module.exports = router;
