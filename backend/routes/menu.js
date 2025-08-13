const express = require('express');
const { body, validationResult } = require('express-validator');
const MenuItem = require('../models/MenuItem');
const CloudKitchen = require('../models/CloudKitchen');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Get menu items with filters
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { 
      cloudKitchen,
      category,
      cuisine,
      diet,
      mealType,
      minPrice,
      maxPrice,
      maxCalories,
      search,
      sortBy = 'rating.average',
      sortOrder = 'desc',
      page = 1,
      limit = 20
    } = req.query;

    let query = { isActive: true, 'availability.isAvailable': true };

    // Filter by cloud kitchen
    if (cloudKitchen) {
      query.cloudKitchen = cloudKitchen;
    }

    // Filter by category
    if (category) {
      query.category = new RegExp(category, 'i');
    }

    // Filter by cuisine
    if (cuisine) {
      query.cuisineType = new RegExp(cuisine, 'i');
    }

    // Filter by dietary preferences
    if (diet) {
      const dietOptions = diet.split(',');
      dietOptions.forEach(option => {
        query[`dietaryInfo.is${option.charAt(0).toUpperCase() + option.slice(1)}`] = true;
      });
    }

    // Filter by meal type
    if (mealType) {
      query.mealType = { $in: mealType.split(',') };
    }

    // Price range filter
    if (minPrice || maxPrice) {
      query['price.base'] = {};
      if (minPrice) query['price.base'].$gte = parseFloat(minPrice);
      if (maxPrice) query['price.base'].$lte = parseFloat(maxPrice);
    }

    // Calorie filter
    if (maxCalories) {
      query['nutrition.calories'] = { $lte: parseInt(maxCalories) };
    }

    // Text search
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { tags: { $in: [new RegExp(search, 'i')] } },
        { searchKeywords: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const sortDirection = sortOrder === 'desc' ? -1 : 1;
    const menuItems = await MenuItem.find(query)
      .populate('cloudKitchen', 'name rating address.city')
      .sort({ [sortBy]: sortDirection })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await MenuItem.countDocuments(query);

    res.json({
      menuItems,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching menu items:', error);
    res.status(500).json({ message: 'Server error fetching menu items' });
  }
});

// Get menu item by ID
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const menuItem = await MenuItem.findOne({
      _id: req.params.id,
      isActive: true
    }).populate('cloudKitchen', 'name rating address operatingHours');

    if (!menuItem) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    res.json({ menuItem });

  } catch (error) {
    console.error('Error fetching menu item:', error);
    res.status(500).json({ message: 'Server error fetching menu item' });
  }
});

// Create new menu item (for cloud kitchen owners)
router.post('/', 
  authenticate, 
  authorize('cloud_kitchen'),
  [
    body('name').trim().isLength({ min: 2 }).withMessage('Item name must be at least 2 characters'),
    body('description').notEmpty().withMessage('Description is required'),
    body('category').notEmpty().withMessage('Category is required'),
    body('price.base').isNumeric().withMessage('Base price is required'),
    body('ingredients').isArray({ min: 1 }).withMessage('At least one ingredient is required')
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

      // Verify kitchen ownership
      const kitchen = await CloudKitchen.findOne({ owner: req.user._id });
      if (!kitchen) {
        return res.status(403).json({ message: 'Cloud kitchen not found' });
      }

      const menuItem = new MenuItem({
        ...req.body,
        cloudKitchen: kitchen._id
      });

      await menuItem.save();

      res.status(201).json({
        message: 'Menu item created successfully',
        menuItem: await menuItem.populate('cloudKitchen', 'name')
      });

    } catch (error) {
      console.error('Error creating menu item:', error);
      res.status(500).json({ message: 'Server error creating menu item' });
    }
  }
);

// Update menu item
router.put('/:id', 
  authenticate, 
  authorize('cloud_kitchen'),
  async (req, res) => {
    try {
      // Verify kitchen ownership
      const kitchen = await CloudKitchen.findOne({ owner: req.user._id });
      if (!kitchen) {
        return res.status(403).json({ message: 'Cloud kitchen not found' });
      }

      const menuItem = await MenuItem.findOne({
        _id: req.params.id,
        cloudKitchen: kitchen._id
      });

      if (!menuItem) {
        return res.status(404).json({ message: 'Menu item not found' });
      }

      // Update allowed fields
      const allowedUpdates = [
        'name', 'description', 'images', 'category', 'subcategory', 'price',
        'nutrition', 'dietaryInfo', 'ingredients', 'customizations', 'availability',
        'preparationTime', 'preparationInstructions', 'chefSpecial', 'chefNotes',
        'tags', 'mealType', 'cuisineType', 'searchKeywords', 'isActive', 'isFeatured'
      ];

      allowedUpdates.forEach(field => {
        if (req.body[field] !== undefined) {
          menuItem[field] = req.body[field];
        }
      });

      await menuItem.save();

      res.json({
        message: 'Menu item updated successfully',
        menuItem
      });

    } catch (error) {
      console.error('Error updating menu item:', error);
      res.status(500).json({ message: 'Server error updating menu item' });
    }
  }
);

// Delete menu item
router.delete('/:id', 
  authenticate, 
  authorize('cloud_kitchen'),
  async (req, res) => {
    try {
      // Verify kitchen ownership
      const kitchen = await CloudKitchen.findOne({ owner: req.user._id });
      if (!kitchen) {
        return res.status(403).json({ message: 'Cloud kitchen not found' });
      }

      const menuItem = await MenuItem.findOne({
        _id: req.params.id,
        cloudKitchen: kitchen._id
      });

      if (!menuItem) {
        return res.status(404).json({ message: 'Menu item not found' });
      }

      // Soft delete - just mark as inactive
      menuItem.isActive = false;
      await menuItem.save();

      res.json({ message: 'Menu item deleted successfully' });

    } catch (error) {
      console.error('Error deleting menu item:', error);
      res.status(500).json({ message: 'Server error deleting menu item' });
    }
  }
);

// Get categories for a cloud kitchen
router.get('/kitchen/:kitchenId/categories', optionalAuth, async (req, res) => {
  try {
    const categories = await MenuItem.distinct('category', {
      cloudKitchen: req.params.kitchenId,
      isActive: true,
      'availability.isAvailable': true
    });

    res.json({ categories });

  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ message: 'Server error fetching categories' });
  }
});

// Get popular menu items
router.get('/popular', optionalAuth, async (req, res) => {
  try {
    const { limit = 10, city, cuisine } = req.query;

    let kitchenQuery = { isActive: true, isVerified: true };
    if (city) {
      kitchenQuery['address.city'] = new RegExp(city, 'i');
    }

    let menuQuery = {
      isActive: true,
      'availability.isAvailable': true,
      'metrics.totalOrders': { $gt: 0 }
    };

    if (cuisine) {
      menuQuery.cuisineType = new RegExp(cuisine, 'i');
    }

    const popularItems = await MenuItem.find(menuQuery)
      .populate({
        path: 'cloudKitchen',
        match: kitchenQuery,
        select: 'name rating address.city'
      })
      .sort({ 
        'metrics.popularityScore': -1, 
        'metrics.totalOrders': -1,
        'rating.average': -1 
      })
      .limit(parseInt(limit));

    // Filter out items where cloudKitchen was not matched
    const filteredItems = popularItems.filter(item => item.cloudKitchen);

    res.json({ popularItems: filteredItems });

  } catch (error) {
    console.error('Error fetching popular items:', error);
    res.status(500).json({ message: 'Server error fetching popular items' });
  }
});

// Search menu items
router.get('/search', optionalAuth, async (req, res) => {
  try {
    const { 
      q, 
      city, 
      maxPrice, 
      diet, 
      cuisine,
      limit = 20 
    } = req.query;

    if (!q) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    let kitchenQuery = { isActive: true, isVerified: true };
    if (city) {
      kitchenQuery['address.city'] = new RegExp(city, 'i');
    }

    let menuQuery = {
      isActive: true,
      'availability.isAvailable': true,
      $text: { $search: q }
    };

    if (maxPrice) {
      menuQuery['price.base'] = { $lte: parseFloat(maxPrice) };
    }

    if (diet) {
      const dietOptions = diet.split(',');
      dietOptions.forEach(option => {
        menuQuery[`dietaryInfo.is${option.charAt(0).toUpperCase() + option.slice(1)}`] = true;
      });
    }

    if (cuisine) {
      menuQuery.cuisineType = new RegExp(cuisine, 'i');
    }

    const searchResults = await MenuItem.find(menuQuery)
      .populate({
        path: 'cloudKitchen',
        match: kitchenQuery,
        select: 'name rating address.city'
      })
      .sort({ score: { $meta: 'textScore' }, 'rating.average': -1 })
      .limit(parseInt(limit));

    // Filter out items where cloudKitchen was not matched
    const filteredResults = searchResults.filter(item => item.cloudKitchen);

    res.json({ 
      searchResults: filteredResults,
      query: q,
      count: filteredResults.length
    });

  } catch (error) {
    console.error('Error searching menu items:', error);
    res.status(500).json({ message: 'Server error searching menu items' });
  }
});

// Get menu item recommendations based on user preferences
router.get('/recommendations', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const { limit = 10 } = req.query;

    let query = {
      isActive: true,
      'availability.isAvailable': true
    };

    // Filter based on user dietary preferences
    if (user.preferences?.diet) {
      const diet = user.preferences.diet;
      query[`dietaryInfo.is${diet.charAt(0).toUpperCase() + diet.slice(1)}`] = true;
    }

    // Filter out allergens
    if (user.preferences?.allergies?.length > 0) {
      query['dietaryInfo.allergens'] = { 
        $not: { $in: user.preferences.allergies } 
      };
    }

    // Filter by cuisine preferences
    if (user.preferences?.cuisinePreferences?.length > 0) {
      query.cuisineType = { $in: user.preferences.cuisinePreferences };
    }

    // Calorie filtering based on health data
    if (user.healthData?.dailyCalories) {
      const maxCaloriesPerMeal = user.healthData.dailyCalories / 3; // Rough estimate
      query['nutrition.calories'] = { $lte: maxCaloriesPerMeal };
    }

    const recommendations = await MenuItem.find(query)
      .populate('cloudKitchen', 'name rating address.city')
      .sort({ 
        'rating.average': -1,
        'metrics.popularityScore': -1 
      })
      .limit(parseInt(limit));

    res.json({ 
      recommendations,
      basedOn: {
        diet: user.preferences?.diet,
        allergies: user.preferences?.allergies,
        cuisinePreferences: user.preferences?.cuisinePreferences,
        dailyCalories: user.healthData?.dailyCalories
      }
    });

  } catch (error) {
    console.error('Error fetching recommendations:', error);
    res.status(500).json({ message: 'Server error fetching recommendations' });
  }
});

module.exports = router;
