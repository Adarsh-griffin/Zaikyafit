const mongoose = require('mongoose');

const cloudKitchenSchema = new mongoose.Schema({
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  images: [{
    url: String,
    caption: String
  }],
  logo: {
    type: String,
    default: ''
  },
  // Location details
  address: {
    street: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    state: {
      type: String,
      required: true
    },
    pincode: {
      type: String,
      required: true
    },
    landmark: String,
    coordinates: {
      lat: {
        type: Number,
        required: true
      },
      lng: {
        type: Number,
        required: true
      }
    }
  },
  // Contact information
  contactInfo: {
    phone: {
      type: String,
      required: true
    },
    email: String,
    whatsapp: String
  },
  // Business details
  businessInfo: {
    gstNumber: String,
    fssaiLicense: String,
    businessLicense: String,
    panNumber: String
  },
  // Kitchen capabilities
  cuisineTypes: [{
    type: String,
    required: true
  }],
  specialties: [String],
  dietaryOptions: {
    vegetarian: { type: Boolean, default: false },
    vegan: { type: Boolean, default: false },
    glutenFree: { type: Boolean, default: false },
    jain: { type: Boolean, default: false },
    organic: { type: Boolean, default: false }
  },
  // Operational details
  operatingHours: {
    monday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
    tuesday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
    wednesday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
    thursday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
    friday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
    saturday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
    sunday: { open: String, close: String, isOpen: { type: Boolean, default: true } }
  },
  deliveryZones: [{
    name: String,
    pincode: String,
    deliveryFee: Number,
    minimumOrder: Number,
    estimatedTime: Number // in minutes
  }],
  // Kitchen status
  status: {
    type: String,
    enum: ['online', 'offline', 'busy'],
    default: 'online'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  isCurrentlyOpen: {
    type: Boolean,
    default: false
  },
  // Ratings and reviews
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    },
    breakdown: {
      5: { type: Number, default: 0 },
      4: { type: Number, default: 0 },
      3: { type: Number, default: 0 },
      2: { type: Number, default: 0 },
      1: { type: Number, default: 0 }
    }
  },
  // Performance metrics
  metrics: {
    totalOrders: { type: Number, default: 0 },
    completedOrders: { type: Number, default: 0 },
    cancelledOrders: { type: Number, default: 0 },
    averagePreparationTime: { type: Number, default: 30 }, // in minutes
    revenue: {
      today: { type: Number, default: 0 },
      thisWeek: { type: Number, default: 0 },
      thisMonth: { type: Number, default: 0 },
      total: { type: Number, default: 0 }
    }
  },
  // Menu categories
  menuCategories: [{
    name: String,
    description: String,
    isActive: { type: Boolean, default: true },
    sortOrder: Number
  }],
  // Packaging and delivery preferences
  packagingOptions: {
    ecofriendly: { type: Boolean, default: false },
    customBranding: { type: Boolean, default: false },
    specialInstructions: String
  },
  // Social media and marketing
  socialMedia: {
    instagram: String,
    facebook: String,
    twitter: String,
    website: String
  },
  // Subscription and plans
  subscriptionPlan: {
    type: String,
    enum: ['basic', 'premium', 'enterprise'],
    default: 'basic'
  },
  subscriptionExpiry: Date,
  // Commission structure
  commissionRate: {
    type: Number,
    default: 15, // percentage
    min: 0,
    max: 30
  }
}, {
  timestamps: true
});

// Virtual for menu items
cloudKitchenSchema.virtual('menuItems', {
  ref: 'MenuItem',
  localField: '_id',
  foreignField: 'cloudKitchen'
});

// Virtual for orders
cloudKitchenSchema.virtual('orders', {
  ref: 'Order',
  localField: '_id',
  foreignField: 'cloudKitchen'
});

// Method to check if kitchen is currently open
cloudKitchenSchema.methods.isCurrentlyOperating = function() {
  const now = new Date();
  const dayOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][now.getDay()];
  const currentTime = now.toTimeString().slice(0, 5); // HH:MM format
  
  const todayHours = this.operatingHours[dayOfWeek];
  
  if (!todayHours.isOpen) return false;
  
  return currentTime >= todayHours.open && currentTime <= todayHours.close;
};

// Method to calculate delivery fee for a pincode
cloudKitchenSchema.methods.getDeliveryFeeForPincode = function(pincode) {
  const zone = this.deliveryZones.find(zone => zone.pincode === pincode);
  return zone ? zone.deliveryFee : null;
};

// Method to check if delivery is available for pincode
cloudKitchenSchema.methods.isDeliveryAvailable = function(pincode) {
  return this.deliveryZones.some(zone => zone.pincode === pincode);
};

// Method to update rating
cloudKitchenSchema.methods.updateRating = function(newRating) {
  this.rating.breakdown[newRating]++;
  this.rating.count++;
  
  const total = Object.keys(this.rating.breakdown).reduce((sum, star) => {
    return sum + (parseInt(star) * this.rating.breakdown[star]);
  }, 0);
  
  this.rating.average = Number((total / this.rating.count).toFixed(1));
};

// Index for location-based queries
cloudKitchenSchema.index({ 'address.coordinates': '2dsphere' });
cloudKitchenSchema.index({ 'address.pincode': 1 });
cloudKitchenSchema.index({ cuisineTypes: 1 });
cloudKitchenSchema.index({ isActive: 1, isVerified: 1 });

module.exports = mongoose.model('CloudKitchen', cloudKitchenSchema);
