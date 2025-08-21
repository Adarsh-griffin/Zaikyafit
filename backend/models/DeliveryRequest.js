const mongoose = require('mongoose');

const deliveryRequestSchema = new mongoose.Schema({
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  deliveryPartnerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  cloudKitchenId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CloudKitchen',
    required: true
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['assigned', 'picked_up', 'in_transit', 'delivered', 'cancelled'],
    default: 'assigned'
  },
  pickupLocation: {
    address: {
      type: String,
      required: true
    },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    }
  },
  deliveryLocation: {
    address: {
      type: String,
      required: true
    },
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  currentLocation: {
    lat: Number,
    lng: Number
  },
  distance: {
    type: Number, // in kilometers
    min: 0
  },
  estimatedDeliveryTime: {
    type: Date
  },
  actualDeliveryTime: {
    type: Date
  },
  acceptedAt: {
    type: Date,
    default: Date.now
  },
  pickedUpAt: {
    type: Date
  },
  deliveredAt: {
    type: Date
  },
  cancelledAt: {
    type: Date
  },
  locationUpdatedAt: {
    type: Date
  },
  deliveryFee: {
    type: Number,
    default: 0,
    min: 0
  },
  tip: {
    type: Number,
    default: 0,
    min: 0
  },
  earnings: {
    base: { type: Number, default: 40 }, // Base delivery earning
    distance: { type: Number, default: 0 }, // Distance-based earning
    incentive: { type: Number, default: 0 }, // Additional incentives
    total: { type: Number, default: 0 }
  },
  deliveryProof: {
    type: String, // Photo URL or signature data
    default: ''
  },
  notes: {
    pickup: String,
    delivery: String,
    issues: String
  },
  customerRating: {
    rating: { type: Number, min: 1, max: 5 },
    feedback: String,
    ratedAt: Date
  },
  deliveryPartnerNotes: {
    type: String,
    maxlength: 500
  },
  // Tracking information
  trackingUpdates: [{
    status: String,
    location: {
      lat: Number,
      lng: Number
    },
    timestamp: { type: Date, default: Date.now },
    message: String
  }],
  // Performance metrics
  metrics: {
    onTimeDelivery: { type: Boolean, default: false },
    deliveryDuration: Number, // in minutes
    pickupToDeliveryTime: Number, // in minutes
    customerWaitTime: Number // in minutes
  }
}, {
  timestamps: true
});

// Indexes for better query performance
deliveryRequestSchema.index({ deliveryPartnerId: 1, status: 1 });
deliveryRequestSchema.index({ orderId: 1 });
deliveryRequestSchema.index({ customerId: 1 });
deliveryRequestSchema.index({ cloudKitchenId: 1 });
deliveryRequestSchema.index({ status: 1, createdAt: -1 });
deliveryRequestSchema.index({ 'pickupLocation.coordinates': '2dsphere' });
deliveryRequestSchema.index({ 'deliveryLocation.coordinates': '2dsphere' });

// Virtual for total delivery time
deliveryRequestSchema.virtual('totalDeliveryTime').get(function() {
  if (this.deliveredAt && this.acceptedAt) {
    return Math.round((this.deliveredAt - this.acceptedAt) / (1000 * 60)); // in minutes
  }
  return null;
});

// Virtual for pickup to delivery time
deliveryRequestSchema.virtual('pickupToDeliveryDuration').get(function() {
  if (this.deliveredAt && this.pickedUpAt) {
    return Math.round((this.deliveredAt - this.pickedUpAt) / (1000 * 60)); // in minutes
  }
  return null;
});

// Virtual for checking if delivery is on time
deliveryRequestSchema.virtual('isOnTime').get(function() {
  if (this.deliveredAt && this.estimatedDeliveryTime) {
    return this.deliveredAt <= this.estimatedDeliveryTime;
  }
  return null;
});

// Pre-save middleware to calculate metrics
deliveryRequestSchema.pre('save', function(next) {
  // Calculate delivery duration when status changes to delivered
  if (this.status === 'delivered' && this.deliveredAt) {
    if (this.acceptedAt) {
      this.metrics.deliveryDuration = Math.round((this.deliveredAt - this.acceptedAt) / (1000 * 60));
    }
    
    if (this.pickedUpAt) {
      this.metrics.pickupToDeliveryTime = Math.round((this.deliveredAt - this.pickedUpAt) / (1000 * 60));
    }
    
    if (this.estimatedDeliveryTime) {
      this.metrics.onTimeDelivery = this.deliveredAt <= this.estimatedDeliveryTime;
    }
  }
  
  // Calculate total earnings
  this.earnings.total = this.earnings.base + this.earnings.distance + this.earnings.incentive + this.tip;
  
  next();
});

// Instance method to add tracking update
deliveryRequestSchema.methods.addTrackingUpdate = function(status, location, message) {
  this.trackingUpdates.push({
    status,
    location,
    message,
    timestamp: new Date()
  });
  
  if (location) {
    this.currentLocation = location;
    this.locationUpdatedAt = new Date();
  }
};

// Instance method to calculate earnings
deliveryRequestSchema.methods.calculateEarnings = function(orderValue, distance) {
  const baseEarning = 40; // Base earning per delivery
  const perKmRate = 8; // ₹8 per km
  const incentive = orderValue > 500 ? 20 : 0; // Bonus for high-value orders
  
  this.earnings.base = baseEarning;
  this.earnings.distance = Math.round(distance * perKmRate);
  this.earnings.incentive = incentive;
  this.earnings.total = this.earnings.base + this.earnings.distance + this.earnings.incentive + this.tip;
  
  return this.earnings.total;
};

// Static method to get delivery partner performance stats
deliveryRequestSchema.statics.getPartnerStats = function(partnerId, startDate, endDate) {
  const matchStage = { 
    deliveryPartnerId: new mongoose.Types.ObjectId(partnerId),
    status: 'delivered'
  };
  
  if (startDate && endDate) {
    matchStage.deliveredAt = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    };
  }
  
  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalDeliveries: { $sum: 1 },
        totalEarnings: { $sum: '$earnings.total' },
        totalDistance: { $sum: '$distance' },
        avgRating: { $avg: '$customerRating.rating' },
        onTimeDeliveries: { $sum: { $cond: ['$metrics.onTimeDelivery', 1, 0] } },
        avgDeliveryTime: { $avg: '$metrics.deliveryDuration' },
        totalTips: { $sum: '$tip' }
      }
    },
    {
      $addFields: {
        onTimePercentage: { 
          $multiply: [
            { $divide: ['$onTimeDeliveries', '$totalDeliveries'] }, 
            100
          ]
        },
        avgEarningsPerDelivery: { $divide: ['$totalEarnings', '$totalDeliveries'] }
      }
    }
  ]);
};

// Static method to find available delivery partners near a location
deliveryRequestSchema.statics.findNearbyPartners = function(lat, lng, maxDistance = 10) {
  return this.aggregate([
    {
      $geoNear: {
        near: { type: 'Point', coordinates: [lng, lat] },
        distanceField: 'distance',
        maxDistance: maxDistance * 1000, // Convert km to meters
        spherical: true
      }
    },
    {
      $match: {
        status: { $in: ['available', 'assigned'] },
        isActive: true
      }
    },
    { $limit: 20 }
  ]);
};

module.exports = mongoose.model('DeliveryRequest', deliveryRequestSchema);
