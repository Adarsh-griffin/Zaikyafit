const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all delivery partners (for admin)
router.get('/delivery-partners', authenticate, authorize('admin'), async (req, res) => {
  try {
    const deliveryPartners = await User.find({ 
      userType: 'delivery_partner',
      isActive: true 
    }).select('-password');

    res.json({ deliveryPartners });
  } catch (error) {
    console.error('Error fetching delivery partners:', error);
    res.status(500).json({ message: 'Server error fetching delivery partners' });
  }
});

// Get nearby delivery partners
router.get('/delivery-partners/nearby', authenticate, async (req, res) => {
  try {
    const { lat, lng, radius = 5 } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    const deliveryPartners = await User.find({
      userType: 'delivery_partner',
      'deliveryPartnerData.isAvailable': true,
      'deliveryPartnerData.currentLocation': {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: radius * 1000 // Convert km to meters
        }
      }
    }).select('-password');

    res.json({ deliveryPartners });
  } catch (error) {
    console.error('Error fetching nearby delivery partners:', error);
    res.status(500).json({ message: 'Server error fetching nearby delivery partners' });
  }
});

// Update delivery partner availability
router.put('/delivery-partner/availability', 
  authenticate, 
  authorize('delivery_partner'),
  async (req, res) => {
    try {
      const { isAvailable, currentLocation } = req.body;

      const updateData = {};
      if (isAvailable !== undefined) {
        updateData['deliveryPartnerData.isAvailable'] = isAvailable;
      }
      if (currentLocation && currentLocation.lat && currentLocation.lng) {
        updateData['deliveryPartnerData.currentLocation'] = currentLocation;
      }

      const user = await User.findByIdAndUpdate(
        req.user._id,
        updateData,
        { new: true }
      ).select('-password');

      res.json({
        message: 'Availability updated successfully',
        user
      });

    } catch (error) {
      console.error('Error updating availability:', error);
      res.status(500).json({ message: 'Server error updating availability' });
    }
  }
);

// Update delivery partner location
router.put('/delivery-partner/location', 
  authenticate, 
  authorize('delivery_partner'),
  [
    body('lat').isNumeric().withMessage('Latitude must be a number'),
    body('lng').isNumeric().withMessage('Longitude must be a number')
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

      res.json({ message: 'Location updated successfully' });

    } catch (error) {
      console.error('Error updating location:', error);
      res.status(500).json({ message: 'Server error updating location' });
    }
  }
);

// Add customer address
router.post('/customer/addresses', 
  authenticate, 
  authorize('customer'),
  [
    body('type').isIn(['home', 'work', 'other']).withMessage('Invalid address type'),
    body('street').notEmpty().withMessage('Street is required'),
    body('city').notEmpty().withMessage('City is required'),
    body('state').notEmpty().withMessage('State is required'),
    body('pincode').notEmpty().withMessage('Pincode is required')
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

      const user = await User.findById(req.user._id);
      
      // If this is the first address or marked as default, make it default
      const isDefault = user.addresses.length === 0 || req.body.isDefault;
      
      // If making this default, unset others
      if (isDefault) {
        user.addresses.forEach(addr => addr.isDefault = false);
      }

      user.addresses.push({
        ...req.body,
        isDefault
      });

      await user.save();

      res.status(201).json({
        message: 'Address added successfully',
        addresses: user.addresses
      });

    } catch (error) {
      console.error('Error adding address:', error);
      res.status(500).json({ message: 'Server error adding address' });
    }
  }
);

// Update customer address
router.put('/customer/addresses/:addressId', 
  authenticate, 
  authorize('customer'),
  async (req, res) => {
    try {
      const user = await User.findById(req.user._id);
      const address = user.addresses.id(req.params.addressId);

      if (!address) {
        return res.status(404).json({ message: 'Address not found' });
      }

      // Update address fields
      Object.keys(req.body).forEach(key => {
        if (key !== '_id' && req.body[key] !== undefined) {
          address[key] = req.body[key];
        }
      });

      // If marking as default, unset others
      if (req.body.isDefault) {
        user.addresses.forEach(addr => {
          if (addr._id.toString() !== req.params.addressId) {
            addr.isDefault = false;
          }
        });
      }

      await user.save();

      res.json({
        message: 'Address updated successfully',
        addresses: user.addresses
      });

    } catch (error) {
      console.error('Error updating address:', error);
      res.status(500).json({ message: 'Server error updating address' });
    }
  }
);

// Delete customer address
router.delete('/customer/addresses/:addressId', 
  authenticate, 
  authorize('customer'),
  async (req, res) => {
    try {
      const user = await User.findById(req.user._id);
      const address = user.addresses.id(req.params.addressId);

      if (!address) {
        return res.status(404).json({ message: 'Address not found' });
      }

      const wasDefault = address.isDefault;
      user.addresses.pull(req.params.addressId);

      // If deleted address was default, make first remaining address default
      if (wasDefault && user.addresses.length > 0) {
        user.addresses[0].isDefault = true;
      }

      await user.save();

      res.json({
        message: 'Address deleted successfully',
        addresses: user.addresses
      });

    } catch (error) {
      console.error('Error deleting address:', error);
      res.status(500).json({ message: 'Server error deleting address' });
    }
  }
);

// Get user statistics (for dashboard)
router.get('/stats', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    
    let stats = {
      totalOrders: user.totalOrders || 0,
      loyaltyPoints: user.loyaltyPoints || 0
    };

    if (user.userType === 'delivery_partner') {
      stats = {
        ...stats,
        totalDeliveries: user.deliveryPartnerData?.totalDeliveries || 0,
        rating: user.deliveryPartnerData?.rating || 0,
        earnings: user.deliveryPartnerData?.earnings || {}
      };
    }

    res.json({ stats });

  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({ message: 'Server error fetching stats' });
  }
});

module.exports = router;
