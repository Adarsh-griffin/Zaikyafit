const express = require('express');
const router = express.Router();
const MenuItem = require('../models/MenuItem');
const CloudKitchen = require('../models/CloudKitchen');
const { authenticate, authorize } = require('../middleware/auth');

// GET /api/menu/search - Search menu items for customers
router.get('/search', async (req, res) => {
  try {
    const { 
      q, // search query
      category,
      healthCategory,
      minPrice,
      maxPrice,
      minCalories,
      maxCalories,
      isVegetarian,
      isVegan,
      isGlutenFree,
      isKeto,
      sortBy,
      page = 1,
      limit = 20,
      cloudKitchenId
    } = req.query;

    const filters = {
      category,
      healthCategory,
      minPrice: minPrice ? parseFloat(minPrice) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
      minCalories: minCalories ? parseInt(minCalories) : undefined,
      maxCalories: maxCalories ? parseInt(maxCalories) : undefined,
      isVegetarian: isVegetarian === 'true',
      isVegan: isVegan === 'true',
      isGlutenFree: isGlutenFree === 'true',
      isKeto: isKeto === 'true',
      sortBy,
      cloudKitchenId
    };

    // Remove undefined values
    Object.keys(filters).forEach(key => {
      if (filters[key] === undefined || filters[key] === false) {
        delete filters[key];
      }
    });

    const menuItems = await MenuItem.searchItems(q, filters)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await MenuItem.countDocuments({
      isAvailable: true,
      ...(q && { $text: { $search: q } }),
      ...filters
    });

    res.json({
      success: true,
      items: menuItems,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Menu search error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search menu items',
      error: error.message
    });
  }
});

// GET /api/menu/popular - Get popular menu items
router.get('/popular', async (req, res) => {
  try {
    const { limit = 10, healthCategory } = req.query;
    
    let query = { isAvailable: true };
    if (healthCategory) {
      query.healthCategory = healthCategory;
    }

    const popularItems = await MenuItem.find(query)
      .populate('cloudKitchenId', 'name address rating')
      .sort({ 'metrics.popularityScore': -1, 'rating.average': -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      items: popularItems
    });

  } catch (error) {
    console.error('Popular items error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch popular items',
      error: error.message
    });
  }
});

// GET /api/menu/categories - Get all available categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await MenuItem.aggregate([
      { $match: { isAvailable: true } },
      { 
        $group: { 
          _id: { category: '$category', healthCategory: '$healthCategory' },
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    const formattedCategories = {
      foodCategories: [...new Set(categories.map(c => c._id.category))],
      healthCategories: [...new Set(categories.map(c => c._id.healthCategory))],
      combinations: categories
    };

    res.json({
      success: true,
      categories: formattedCategories
    });

  } catch (error) {
    console.error('Categories fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories',
      error: error.message
    });
  }
});

// GET /api/menu/item/:id - Get specific menu item details
router.get('/item/:id', async (req, res) => {
  try {
    const menuItem = await MenuItem.findById(req.params.id)
      .populate('cloudKitchenId', 'name address rating contactInfo')
      .populate('reviews.userId', 'name');

    if (!menuItem || !menuItem.isAvailable) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }

    res.json({
      success: true,
      item: menuItem
    });

  } catch (error) {
    console.error('Menu item fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch menu item',
      error: error.message
    });
  }
});

// POST /api/menu/create - Create new menu item (Kitchen owners only)
router.post('/create', authenticate, authorize('cloud_kitchen'), async (req, res) => {
  try {
    const kitchenOwnerId = req.user._id;
    
    // Find the cloud kitchen owned by this user
    const cloudKitchen = await CloudKitchen.findOne({ ownerId: kitchenOwnerId });
    if (!cloudKitchen) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to create menu items'
      });
    }

    const menuItemData = {
      ...req.body,
      cloudKitchenId: cloudKitchen._id
    };

    const menuItem = new MenuItem(menuItemData);
    await menuItem.save();

    res.status(201).json({
      success: true,
      message: 'Menu item created successfully',
      item: menuItem
    });

  } catch (error) {
    console.error('Menu item creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create menu item',
      error: error.message
    });
  }
});

// PUT /api/menu/update/:id - Update menu item (Kitchen owners only)
router.put('/update/:id', authenticate, authorize('cloud_kitchen'), async (req, res) => {
  try {
    const kitchenOwnerId = req.user._id;
    const menuItemId = req.params.id;
    
    // Find the cloud kitchen owned by this user
    const cloudKitchen = await CloudKitchen.findOne({ ownerId: kitchenOwnerId });
    if (!cloudKitchen) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update menu items'
      });
    }

    // Check if the menu item belongs to this kitchen
    const menuItem = await MenuItem.findOne({ 
      _id: menuItemId, 
      cloudKitchenId: cloudKitchen._id 
    });

    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found or not owned by your kitchen'
      });
    }

    // Update the menu item
    Object.assign(menuItem, req.body);
    await menuItem.save();

    res.json({
      success: true,
      message: 'Menu item updated successfully',
      item: menuItem
    });

  } catch (error) {
    console.error('Menu item update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update menu item',
      error: error.message
    });
  }
});

// DELETE /api/menu/delete/:id - Delete menu item (Kitchen owners only)
router.delete('/delete/:id', authenticate, authorize('cloud_kitchen'), async (req, res) => {
  try {
    const kitchenOwnerId = req.user._id;
    const menuItemId = req.params.id;
    
    // Find the cloud kitchen owned by this user
    const cloudKitchen = await CloudKitchen.findOne({ ownerId: kitchenOwnerId });
    if (!cloudKitchen) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete menu items'
      });
    }

    // Check if the menu item belongs to this kitchen
    const menuItem = await MenuItem.findOne({ 
      _id: menuItemId, 
      cloudKitchenId: cloudKitchen._id 
    });

    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found or not owned by your kitchen'
      });
    }

    await MenuItem.findByIdAndDelete(menuItemId);

    res.json({
      success: true,
      message: 'Menu item deleted successfully'
    });

  } catch (error) {
    console.error('Menu item deletion error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete menu item',
      error: error.message
    });
  }
});

// GET /api/menu/my-menu - Get kitchen's menu items (Kitchen owners only)
router.get('/my-menu', authenticate, authorize('cloud_kitchen'), async (req, res) => {
  try {
    const kitchenOwnerId = req.user._id;
    const { page = 1, limit = 20, category, isAvailable } = req.query;
    
    // Find the cloud kitchen owned by this user
    const cloudKitchen = await CloudKitchen.findOne({ ownerId: kitchenOwnerId });
    if (!cloudKitchen) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view menu items'
      });
    }

    let query = { cloudKitchenId: cloudKitchen._id };
    if (category) query.category = category;
    if (isAvailable !== undefined) query.isAvailable = isAvailable === 'true';

    const menuItems = await MenuItem.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await MenuItem.countDocuments(query);

    res.json({
      success: true,
      items: menuItems,
      kitchen: cloudKitchen,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('My menu fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch menu items',
      error: error.message
    });
  }
});

// POST /api/menu/review/:id - Add review to menu item (Customers only)
router.post('/review/:id', authenticate, authorize('customer'), async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const menuItemId = req.params.id;
    const userId = req.user._id;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }

    const menuItem = await MenuItem.findById(menuItemId);
    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }

    // Check if user already reviewed this item
    const existingReview = menuItem.reviews.find(
      review => review.userId.toString() === userId.toString()
    );

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this item'
      });
    }

    // Add review
    menuItem.reviews.push({
      userId,
      rating,
      comment,
      createdAt: new Date()
    });

    // Update rating statistics
    menuItem.rating.breakdown[rating]++;
    menuItem.rating.count++;
    
    const totalScore = Object.keys(menuItem.rating.breakdown).reduce((sum, star) => {
      return sum + (parseInt(star) * menuItem.rating.breakdown[star]);
    }, 0);
    
    menuItem.rating.average = Number((totalScore / menuItem.rating.count).toFixed(1));

    await menuItem.save();

    res.json({
      success: true,
      message: 'Review added successfully',
      rating: menuItem.rating
    });

  } catch (error) {
    console.error('Review submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit review',
      error: error.message
    });
  }
});

// PUT /api/menu/toggle-availability/:id - Toggle menu item availability
router.put('/toggle-availability/:id', authenticate, authorize('cloud_kitchen'), async (req, res) => {
  try {
    const kitchenOwnerId = req.user._id;
    const menuItemId = req.params.id;
    
    const cloudKitchen = await CloudKitchen.findOne({ ownerId: kitchenOwnerId });
    if (!cloudKitchen) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to modify menu items'
      });
    }

    const menuItem = await MenuItem.findOne({ 
      _id: menuItemId, 
      cloudKitchenId: cloudKitchen._id 
    });

    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }

    menuItem.isAvailable = !menuItem.isAvailable;
    await menuItem.save();

    res.json({
      success: true,
      message: `Menu item ${menuItem.isAvailable ? 'enabled' : 'disabled'} successfully`,
      item: menuItem
    });

  } catch (error) {
    console.error('Toggle availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to toggle availability',
      error: error.message
    });
  }
});

module.exports = router;
