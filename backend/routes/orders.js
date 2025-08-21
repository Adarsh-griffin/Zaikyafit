const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const CloudKitchen = require('../models/CloudKitchen');
const User = require('../models/User');
const { authenticate } = require('../middleware/auth');
const {
  getCoordinatesFromAddress,
  extractPincode,
  findNearbyKitchens,
  isPeakHours
} = require('../utils/geolocation');

// POST /api/orders/diy-order - Save DIY recipe to user's cookbook
router.post('/diy-order', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { recipe, specialInstructions } = req.body;

    const diyOrder = new Order({
      userId,
      type: 'diy',
      recipe: {
        id: recipe.id || Date.now(),
        title: recipe.title,
        ingredients: recipe.ingredients || recipe.extendedIngredients,
        steps: recipe.steps,
        nutrition: recipe.nutrition,
        servings: recipe.servings,
        cookingTime: recipe.cookingTime
      },
      status: 'completed',
      estimatedPrice: req.body.estimatedPrice || 0,
      specialInstructions,
      createdAt: new Date(),
      completedAt: new Date()
    });

    await diyOrder.save();

    // Also save to user's recipe book
    await User.findByIdAndUpdate(userId, {
      $push: { savedRecipes: diyOrder.recipe }
    });

    res.status(201).json({
      success: true,
      message: 'Recipe saved to your cookbook!',
      order: diyOrder
    });

  } catch (error) {
    console.error('DIY order error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to save recipe',
      error: error.message 
    });
  }
});

// POST /api/orders/chef-order - Create chef order and find cloud kitchens
router.post('/chef-order', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { recipe, deliveryAddress, phone, specialInstructions, estimatedPrice } = req.body;

    if (!deliveryAddress || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Delivery address and phone number are required for chef orders'
      });
    }

    // Create the order
    const chefOrder = new Order({
      userId,
      type: 'chef',
      recipe: {
        id: recipe.id || Date.now(),
        title: recipe.title,
        ingredients: recipe.ingredients || recipe.extendedIngredients,
        steps: recipe.steps,
        nutrition: recipe.nutrition,
        servings: recipe.servings,
        cookingTime: recipe.cookingTime
      },
      deliveryAddress,
      phone,
      status: 'pending',
      estimatedPrice: estimatedPrice || 0,
      specialInstructions,
      createdAt: new Date()
    });

    await chefOrder.save();

    // Get customer coordinates from address
    let customerCoordinates;
    let customerPincode = extractPincode(deliveryAddress);

    try {
      customerCoordinates = await getCoordinatesFromAddress(deliveryAddress);
    } catch (error) {
      console.error('Geocoding failed:', error);
      // Use a default location if geocoding fails
      customerCoordinates = { lat: 28.6139, lng: 77.2090 }; // Delhi default
    }

    // Find all active cloud kitchens
    const allKitchens = await CloudKitchen.find({
      isActive: true,
      status: 'online'
    }).populate('ownerId', 'name email phone');

    // Find nearby kitchens using smart matching
    const nearbyKitchens = findNearbyKitchens(
      allKitchens,
      customerCoordinates.lat,
      customerCoordinates.lng,
      customerPincode,
      15 // Max 15km radius
    );

    // Update order with customer coordinates for future reference
    chefOrder.customerLocation = {
      coordinates: customerCoordinates,
      pincode: customerPincode
    };
    await chefOrder.save();

    // Notify nearby cloud kitchens via Socket.IO
    const io = req.app.get('io');
    if (io && nearbyKitchens.length > 0) {
      const orderNotification = {
        orderId: chefOrder._id,
        recipe: chefOrder.recipe,
        deliveryAddress: chefOrder.deliveryAddress,
        estimatedPrice: chefOrder.estimatedPrice,
        specialInstructions: chefOrder.specialInstructions,
        customer: {
          phone: chefOrder.phone
        },
        distance: null, // Will be set per kitchen
        deliveryFee: null, // Will be set per kitchen
        estimatedTime: null // Will be set per kitchen
      };

      nearbyKitchens.forEach(kitchen => {
        const kitchenSpecificNotification = {
          ...orderNotification,
          distance: kitchen.distance,
          deliveryFee: kitchen.deliveryFee,
          estimatedTime: kitchen.estimatedDeliveryTime
        };

        io.to(`kitchen-${kitchen._id}`).emit('new-order-request', kitchenSpecificNotification);
      });
    }

    res.status(201).json({
      success: true,
      message: nearbyKitchens.length > 0
        ? `Order request sent to ${nearbyKitchens.length} nearby cloud kitchens!`
        : 'No nearby cloud kitchens found. Your order is in queue.',
      order: chefOrder,
      nearbyKitchens: nearbyKitchens.length,
      kitchenDetails: nearbyKitchens.slice(0, 3).map(k => ({
        name: k.name,
        distance: k.distance,
        rating: k.rating.average,
        estimatedTime: k.estimatedDeliveryTime
      }))
    });

  } catch (error) {
    console.error('Chef order error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to place chef order',
      error: error.message 
    });
  }
});

// GET /api/orders/my-orders - Get user's orders
router.get('/my-orders', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { type, status, page = 1, limit = 10 } = req.query;

    const filter = { userId };
    if (type) filter.type = type;
    if (status) filter.status = status;

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('cloudKitchenId', 'name address')
      .populate('deliveryPartnerId', 'name phone');

    const total = await Order.countDocuments(filter);

    res.json({
      success: true,
      orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch orders',
      error: error.message 
    });
  }
});

// PUT /api/orders/:orderId/accept - Cloud kitchen accepts order
router.put('/:orderId/accept', authMiddleware, async (req, res) => {
  try {
    const { orderId } = req.params;
    const kitchenOwnerId = req.user.id;

    // Find the cloud kitchen owned by this user
    const cloudKitchen = await CloudKitchen.findOne({ ownerId: kitchenOwnerId });
    if (!cloudKitchen) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to accept orders'
      });
    }

    // Find and update the order
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Order is no longer available'
      });
    }

    // Accept the order
    order.status = 'accepted';
    order.cloudKitchenId = cloudKitchen._id;
    order.acceptedAt = new Date();
    order.estimatedDeliveryTime = new Date(Date.now() + 45 * 60 * 1000); // 45 minutes from now

    await order.save();

    // Notify customer via Socket.IO
    const io = req.app.get('io');
    if (io) {
      io.to(`user-${order.userId}`).emit('order-accepted', {
        orderId: order._id,
        kitchenName: cloudKitchen.name,
        estimatedDeliveryTime: order.estimatedDeliveryTime
      });
    }

    res.json({
      success: true,
      message: 'Order accepted successfully!',
      order
    });

  } catch (error) {
    console.error('Accept order error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to accept order',
      error: error.message 
    });
  }
});

// PUT /api/orders/:orderId/update-status - Update order status
router.put('/:orderId/update-status', authMiddleware, async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, estimatedDeliveryTime } = req.body;
    
    const validStatuses = ['pending', 'accepted', 'preparing', 'ready', 'picked_up', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Update order status
    order.status = status;
    if (estimatedDeliveryTime) {
      order.estimatedDeliveryTime = new Date(estimatedDeliveryTime);
    }
    if (status === 'delivered') {
      order.deliveredAt = new Date();
    }

    await order.save();

    // Notify customer via Socket.IO
    const io = req.app.get('io');
    if (io) {
      io.to(`user-${order.userId}`).emit('order-status-update', {
        orderId: order._id,
        status: order.status,
        estimatedDeliveryTime: order.estimatedDeliveryTime
      });
    }

    res.json({
      success: true,
      message: 'Order status updated successfully!',
      order
    });

  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update order status',
      error: error.message 
    });
  }
});

// GET /api/orders/kitchen-orders - Get orders for cloud kitchen
router.get('/kitchen-orders', authMiddleware, async (req, res) => {
  try {
    const kitchenOwnerId = req.user.id;
    
    // Find the cloud kitchen owned by this user
    const cloudKitchen = await CloudKitchen.findOne({ ownerId: kitchenOwnerId });
    if (!cloudKitchen) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view kitchen orders'
      });
    }

    const { status, page = 1, limit = 10 } = req.query;

    // Get pending orders for all kitchens or specific orders for this kitchen
    const filter = status === 'pending' 
      ? { status: 'pending', type: 'chef' }
      : { cloudKitchenId: cloudKitchen._id };

    if (status && status !== 'pending') {
      filter.status = status;
    }

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('userId', 'name email phone');

    const total = await Order.countDocuments(filter);

    res.json({
      success: true,
      orders,
      kitchen: cloudKitchen,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get kitchen orders error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch kitchen orders',
      error: error.message 
    });
  }
});

// DELETE /api/orders/:orderId - Cancel order
router.delete('/:orderId', authMiddleware, async (req, res) => {
  try {
    const { orderId } = req.params;
    const userId = req.user.id;

    const order = await Order.findOne({ _id: orderId, userId });
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (['delivered', 'cancelled'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel this order'
      });
    }

    order.status = 'cancelled';
    order.cancelledAt = new Date();
    await order.save();

    // Notify kitchen and delivery partner via Socket.IO
    const io = req.app.get('io');
    if (io) {
      if (order.cloudKitchenId) {
        io.to(`kitchen-${order.cloudKitchenId}`).emit('order-cancelled', {
          orderId: order._id
        });
      }
      if (order.deliveryPartnerId) {
        io.to(`delivery-${order.deliveryPartnerId}`).emit('order-cancelled', {
          orderId: order._id
        });
      }
    }

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      order
    });

  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to cancel order',
      error: error.message 
    });
  }
});

module.exports = router;
