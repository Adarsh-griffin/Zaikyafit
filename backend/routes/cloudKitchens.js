const express = require('express');
const { body, validationResult } = require('express-validator');
const CloudKitchen = require('../models/CloudKitchen');
const MenuItem = require('../models/MenuItem');
const Order = require('../models/Order');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Get all cloud kitchens (public, with filters)
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { 
      city, 
      pincode, 
      cuisine, 
      diet, 
      lat, 
      lng, 
      radius = 10,
      page = 1, 
      limit = 10,
      sortBy = 'rating.average'
    } = req.query;

    let query = { isActive: true, isVerified: true };
    
    // Location-based filtering
    if (pincode) {
      query['deliveryZones.pincode'] = pincode;
    } else if (city) {
      query['address.city'] = new RegExp(city, 'i');
    }

    // Cuisine filtering
    if (cuisine) {
      query.cuisineTypes = { $in: cuisine.split(',') };
    }

    // Dietary options filtering
    if (diet) {
      const dietOptions = diet.split(',');
      dietOptions.forEach(option => {
        query[`dietaryOptions.${option}`] = true;
      });
    }

    let kitchens;

    // Geolocation-based search
    if (lat && lng) {
      kitchens = await CloudKitchen.aggregate([
        {
          $geoNear: {
            near: {
              type: 'Point',
              coordinates: [parseFloat(lng), parseFloat(lat)]
            },
            distanceField: 'distance',
            maxDistance: radius * 1000, // Convert km to meters
            query: query,
            spherical: true
          }
        },
        {
          $sort: { [sortBy]: -1 }
        },
        {
          $skip: (page - 1) * limit
        },
        {
          $limit: parseInt(limit)
        },
        {
          $lookup: {
            from: 'menuitems',
            localField: '_id',
            foreignField: 'cloudKitchen',
            as: 'menuItems',
            pipeline: [
              { $match: { isActive: true, 'availability.isAvailable': true } },
              { $limit: 5 } // Sample menu items
            ]
          }
        }
      ]);
    } else {
      kitchens = await CloudKitchen.find(query)
        .sort({ [sortBy]: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .populate({
          path: 'menuItems',
          match: { isActive: true, 'availability.isAvailable': true },
          options: { limit: 5 }
        });
    }

    const total = await CloudKitchen.countDocuments(query);

    res.json({
      kitchens,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching cloud kitchens:', error);
    res.status(500).json({ message: 'Server error fetching cloud kitchens' });
  }
});

// Get kitchen by ID
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const kitchen = await CloudKitchen.findOne({
      _id: req.params.id,
      isActive: true
    }).populate({
      path: 'menuItems',
      match: { isActive: true },
      options: { sort: { sortOrder: 1, 'rating.average': -1 } }
    });

    if (!kitchen) {
      return res.status(404).json({ message: 'Cloud kitchen not found' });
    }

    res.json({ kitchen });

  } catch (error) {
    console.error('Error fetching cloud kitchen:', error);
    res.status(500).json({ message: 'Server error fetching cloud kitchen' });
  }
});

// Create new cloud kitchen (for cloud kitchen owners)
router.post('/', 
  authenticate, 
  authorize('cloud_kitchen'),
  [
    body('name').trim().isLength({ min: 2 }).withMessage('Kitchen name must be at least 2 characters'),
    body('description').notEmpty().withMessage('Description is required'),
    body('address.street').notEmpty().withMessage('Street address is required'),
    body('address.city').notEmpty().withMessage('City is required'),
    body('address.state').notEmpty().withMessage('State is required'),
    body('address.pincode').notEmpty().withMessage('Pincode is required'),
    body('address.coordinates.lat').isNumeric().withMessage('Latitude is required'),
    body('address.coordinates.lng').isNumeric().withMessage('Longitude is required'),
    body('contactInfo.phone').isMobilePhone('en-IN').withMessage('Valid phone number is required'),
    body('cuisineTypes').isArray({ min: 1 }).withMessage('At least one cuisine type is required')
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

      // Check if user already has a cloud kitchen
      const existingKitchen = await CloudKitchen.findOne({ owner: req.user._id });
      if (existingKitchen) {
        return res.status(400).json({ 
          message: 'You already have a cloud kitchen registered' 
        });
      }

      const kitchen = new CloudKitchen({
        ...req.body,
        owner: req.user._id
      });

      await kitchen.save();

      res.status(201).json({
        message: 'Cloud kitchen created successfully',
        kitchen
      });

    } catch (error) {
      console.error('Error creating cloud kitchen:', error);
      res.status(500).json({ message: 'Server error creating cloud kitchen' });
    }
  }
);

// Update cloud kitchen
router.put('/:id', 
  authenticate, 
  authorize('cloud_kitchen'),
  async (req, res) => {
    try {
      const kitchen = await CloudKitchen.findOne({
        _id: req.params.id,
        owner: req.user._id
      });

      if (!kitchen) {
        return res.status(404).json({ message: 'Cloud kitchen not found or unauthorized' });
      }

      // Update allowed fields
      const allowedUpdates = [
        'name', 'description', 'images', 'logo', 'address', 'contactInfo',
        'businessInfo', 'cuisineTypes', 'specialties', 'dietaryOptions',
        'operatingHours', 'deliveryZones', 'packagingOptions', 'socialMedia'
      ];

      allowedUpdates.forEach(field => {
        if (req.body[field] !== undefined) {
          kitchen[field] = req.body[field];
        }
      });

      await kitchen.save();

      res.json({
        message: 'Cloud kitchen updated successfully',
        kitchen
      });

    } catch (error) {
      console.error('Error updating cloud kitchen:', error);
      res.status(500).json({ message: 'Server error updating cloud kitchen' });
    }
  }
);

// Get kitchen dashboard data
router.get('/:id/dashboard', 
  authenticate, 
  authorize('cloud_kitchen'),
  async (req, res) => {
    try {
      const kitchen = await CloudKitchen.findOne({
        _id: req.params.id,
        owner: req.user._id
      });

      if (!kitchen) {
        return res.status(404).json({ message: 'Cloud kitchen not found or unauthorized' });
      }

      // Get recent orders
      const recentOrders = await Order.find({
        cloudKitchen: kitchen._id,
        createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Last 24 hours
      }).populate('customer', 'name phone').sort({ createdAt: -1 }).limit(10);

      // Get pending orders
      const pendingOrders = await Order.find({
        cloudKitchen: kitchen._id,
        status: { $in: ['placed', 'confirmed', 'preparing'] }
      }).populate('customer', 'name phone').sort({ createdAt: 1 });

      // Calculate today's metrics
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const todayOrders = await Order.find({
        cloudKitchen: kitchen._id,
        createdAt: { $gte: today }
      });

      const todayRevenue = todayOrders.reduce((sum, order) => {
        return sum + (order.status === 'delivered' ? order.pricing.total : 0);
      }, 0);

      const dashboardData = {
        kitchen: {
          name: kitchen.name,
          rating: kitchen.rating,
          isCurrentlyOpen: kitchen.isCurrentlyOperating(),
          totalOrders: kitchen.metrics.totalOrders,
          totalRevenue: kitchen.metrics.revenue.total
        },
        todayMetrics: {
          orders: todayOrders.length,
          revenue: todayRevenue,
          avgOrderValue: todayOrders.length > 0 ? todayRevenue / todayOrders.length : 0
        },
        recentOrders,
        pendingOrders
      };

      res.json(dashboardData);

    } catch (error) {
      console.error('Error fetching kitchen dashboard:', error);
      res.status(500).json({ message: 'Server error fetching dashboard data' });
    }
  }
);

// Update kitchen operating status
router.put('/:id/status', 
  authenticate, 
  authorize('cloud_kitchen'),
  async (req, res) => {
    try {
      const { isCurrentlyOpen } = req.body;

      const kitchen = await CloudKitchen.findOneAndUpdate(
        { _id: req.params.id, owner: req.user._id },
        { isCurrentlyOpen },
        { new: true }
      );

      if (!kitchen) {
        return res.status(404).json({ message: 'Cloud kitchen not found or unauthorized' });
      }

      res.json({
        message: `Kitchen ${isCurrentlyOpen ? 'opened' : 'closed'} successfully`,
        isCurrentlyOpen: kitchen.isCurrentlyOpen
      });

    } catch (error) {
      console.error('Error updating kitchen status:', error);
      res.status(500).json({ message: 'Server error updating kitchen status' });
    }
  }
);

// Get kitchen menu
router.get('/:id/menu', optionalAuth, async (req, res) => {
  try {
    const { category, diet, sortBy = 'sortOrder' } = req.query;

    let query = { 
      cloudKitchen: req.params.id, 
      isActive: true,
      'availability.isAvailable': true
    };

    if (category) {
      query.category = category;
    }

    if (diet) {
      const dietOptions = diet.split(',');
      dietOptions.forEach(option => {
        query[`dietaryInfo.is${option.charAt(0).toUpperCase() + option.slice(1)}`] = true;
      });
    }

    const menuItems = await MenuItem.find(query)
      .sort({ [sortBy]: 1, 'rating.average': -1 })
      .populate('cloudKitchen', 'name rating');

    // Group by category
    const menuByCategory = menuItems.reduce((acc, item) => {
      if (!acc[item.category]) {
        acc[item.category] = [];
      }
      acc[item.category].push(item);
      return acc;
    }, {});

    res.json({ 
      menuItems,
      menuByCategory 
    });

  } catch (error) {
    console.error('Error fetching kitchen menu:', error);
    res.status(500).json({ message: 'Server error fetching menu' });
  }
});

// Get nearby orders for kitchen
router.get('/:id/nearby-orders', 
  authenticate, 
  authorize('cloud_kitchen'),
  async (req, res) => {
    try {
      const kitchen = await CloudKitchen.findOne({
        _id: req.params.id,
        owner: req.user._id
      });

      if (!kitchen) {
        return res.status(404).json({ message: 'Cloud kitchen not found or unauthorized' });
      }

      // Get orders in delivery zones
      const deliveryPincodes = kitchen.deliveryZones.map(zone => zone.pincode);
      
      const nearbyOrders = await Order.find({
        cloudKitchen: { $ne: kitchen._id }, // Exclude own orders
        'deliveryAddress.pincode': { $in: deliveryPincodes },
        status: 'placed',
        isChefRequest: true, // Only chef requests can be picked up by other kitchens
        createdAt: { $gte: new Date(Date.now() - 2 * 60 * 60 * 1000) } // Last 2 hours
      }).populate('customer', 'name').sort({ createdAt: -1 }).limit(20);

      res.json({ nearbyOrders });

    } catch (error) {
      console.error('Error fetching nearby orders:', error);
      res.status(500).json({ message: 'Server error fetching nearby orders' });
    }
  }
);

module.exports = router;
