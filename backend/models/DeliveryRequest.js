const mongoose = require('mongoose');

const deliveryRequestSchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  cloudKitchen: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CloudKitchen',
    required: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User' // delivery partner
  },
  // Pickup details
  pickupLocation: {
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String,
      landmark: String
    },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    },
    contactPerson: String,
    contactPhone: String,
    instructions: String
  },
  // Delivery details
  deliveryLocation: {
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String,
      landmark: String
    },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    },
    contactPerson: String,
    contactPhone: String,
    instructions: String
  },
  // Delivery request status
  status: {
    type: String,
    enum: [
      'pending',          // Waiting for delivery partner
      'accepted',         // Accepted by delivery partner
      'heading_to_pickup', // On the way to pickup
      'at_pickup',        // Arrived at pickup location
      'picked_up',        // Food picked up from kitchen
      'heading_to_delivery', // On the way to customer
      'at_delivery',      // Arrived at delivery location
      'delivered',        // Successfully delivered
      'cancelled',        // Cancelled
      'failed'           // Delivery failed
    ],
    default: 'pending'
  },
  statusHistory: [{
    status: String,
    timestamp: { type: Date, default: Date.now },
    note: String,
    location: {
      lat: Number,
      lng: Number
    }
  }],
  // Timing details
  timing: {
    requestedAt: { type: Date, default: Date.now },
    acceptedAt: Date,
    pickedUpAt: Date,
    deliveredAt: Date,
    estimatedPickupTime: Date,
    estimatedDeliveryTime: Date,
    actualTravelTime: Number, // in minutes
    totalDeliveryTime: Number // in minutes
  },
  // Distance and route
  route: {
    totalDistance: Number, // in kilometers
    estimatedDuration: Number, // in minutes
    actualDuration: Number, // in minutes
    routePolyline: String, // encoded polyline for route visualization
    waypoints: [{
      lat: Number,
      lng: Number,
      timestamp: Date,
      type: String // 'pickup', 'delivery', 'waypoint'
    }]
  },
  // Delivery fee structure
  pricing: {
    baseFee: {
      type: Number,
      required: true
    },
    distanceFee: {
      type: Number,
      default: 0
    },
    timeFee: {
      type: Number,
      default: 0
    },
    surcharge: {
      amount: { type: Number, default: 0 },
      reason: String // 'peak_hours', 'weather', 'long_distance'
    },
    tip: {
      type: Number,
      default: 0
    },
    total: {
      type: Number,
      required: true
    }
  },
  // Special instructions and requirements
  specialInstructions: String,
  deliveryPreferences: {
    contactless: { type: Boolean, default: false },
    leaveAtDoor: { type: Boolean, default: false },
    callOnArrival: { type: Boolean, default: true },
    requireSignature: { type: Boolean, default: false }
  },
  // Package details
  packageInfo: {
    itemCount: Number,
    estimatedWeight: Number, // in kg
    specialHandling: [String], // 'fragile', 'hot', 'cold', 'liquid'
    packagingType: String,
    temperatureRequirement: String // 'hot', 'cold', 'frozen', 'room_temp'
  },
  // Real-time tracking
  currentLocation: {
    lat: Number,
    lng: Number,
    lastUpdated: { type: Date, default: Date.now },
    accuracy: Number // in meters
  },
  trackingHistory: [{
    lat: Number,
    lng: Number,
    timestamp: { type: Date, default: Date.now },
    speed: Number, // in km/h
    bearing: Number // direction in degrees
  }],
  // Delivery verification
  verification: {
    pickupCode: String,
    deliveryCode: String,
    pickupPhoto: String,
    deliveryPhoto: String,
    customerSignature: String,
    verificationMethod: {
      type: String,
      enum: ['code', 'photo', 'signature', 'location'],
      default: 'code'
    }
  },
  // Issues and escalation
  issues: [{
    type: {
      type: String,
      enum: ['delayed', 'lost', 'damaged', 'wrong_address', 'customer_unavailable', 'other']
    },
    description: String,
    reportedBy: {
      type: String,
      enum: ['customer', 'delivery_partner', 'kitchen', 'system']
    },
    reportedAt: { type: Date, default: Date.now },
    resolution: String,
    resolvedAt: Date
  }],
  // Rating and feedback
  rating: {
    byCustomer: {
      rating: { type: Number, min: 1, max: 5 },
      feedback: String,
      ratedAt: Date
    },
    byKitchen: {
      rating: { type: Number, min: 1, max: 5 },
      feedback: String,
      ratedAt: Date
    },
    byDeliveryPartner: {
      customerRating: { type: Number, min: 1, max: 5 },
      kitchenRating: { type: Number, min: 1, max: 5 },
      feedback: String,
      ratedAt: Date
    }
  },
  // Cancellation details
  cancellation: {
    reason: String,
    cancelledBy: {
      type: String,
      enum: ['customer', 'delivery_partner', 'kitchen', 'admin', 'system']
    },
    cancelledAt: Date,
    compensation: {
      customer: Number,
      deliveryPartner: Number,
      kitchen: Number
    }
  },
  // Priority and urgency
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'urgent'],
    default: 'normal'
  },
  urgencyFactors: [String], // 'peak_time', 'long_wait', 'vip_customer', 'first_order'
}, {
  timestamps: true
});

// Method to update delivery status
deliveryRequestSchema.methods.updateStatus = function(newStatus, note = '', location = null) {
  this.status = newStatus;
  this.statusHistory.push({
    status: newStatus,
    timestamp: new Date(),
    note,
    location
  });
  
  // Update timing based on status
  const now = new Date();
  switch (newStatus) {
    case 'accepted':
      this.timing.acceptedAt = now;
      break;
    case 'picked_up':
      this.timing.pickedUpAt = now;
      break;
    case 'delivered':
      this.timing.deliveredAt = now;
      if (this.timing.pickedUpAt) {
        this.timing.actualTravelTime = Math.round((now - this.timing.pickedUpAt) / (1000 * 60));
      }
      if (this.timing.requestedAt) {
        this.timing.totalDeliveryTime = Math.round((now - this.timing.requestedAt) / (1000 * 60));
      }
      break;
  }
};

// Method to calculate delivery fee
deliveryRequestSchema.methods.calculateDeliveryFee = function(distance, duration, surchargeFactors = []) {
  let baseFee = this.pricing.baseFee || 20; // Default base fee
  let distanceFee = distance > 3 ? (distance - 3) * 5 : 0; // ₹5 per km after 3km
  let timeFee = duration > 30 ? (duration - 30) * 1 : 0; // ₹1 per minute after 30 min
  
  let surcharge = 0;
  surchargeFactors.forEach(factor => {
    switch (factor) {
      case 'peak_hours':
        surcharge += baseFee * 0.2; // 20% surcharge
        break;
      case 'bad_weather':
        surcharge += baseFee * 0.15; // 15% surcharge
        break;
      case 'long_distance':
        if (distance > 10) surcharge += baseFee * 0.3; // 30% surcharge for >10km
        break;
    }
  });
  
  this.pricing.distanceFee = distanceFee;
  this.pricing.timeFee = timeFee;
  this.pricing.surcharge.amount = surcharge;
  this.pricing.total = baseFee + distanceFee + timeFee + surcharge + (this.pricing.tip || 0);
  
  return this.pricing.total;
};

// Method to update location
deliveryRequestSchema.methods.updateLocation = function(lat, lng, accuracy = null) {
  this.currentLocation = {
    lat,
    lng,
    lastUpdated: new Date(),
    accuracy
  };
  
  // Add to tracking history
  this.trackingHistory.push({
    lat,
    lng,
    timestamp: new Date()
  });
  
  // Keep only last 100 tracking points to avoid document size issues
  if (this.trackingHistory.length > 100) {
    this.trackingHistory = this.trackingHistory.slice(-100);
  }
};

// Method to find nearby delivery partners
deliveryRequestSchema.statics.findNearbyDeliveryPartners = function(lat, lng, radiusInKm = 5) {
  return this.model('User').find({
    userType: 'delivery_partner',
    'deliveryPartnerData.isAvailable': true,
    'deliveryPartnerData.currentLocation': {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [lng, lat]
        },
        $maxDistance: radiusInKm * 1000 // Convert km to meters
      }
    }
  });
};

// Indexes for efficient queries
deliveryRequestSchema.index({ order: 1 });
deliveryRequestSchema.index({ assignedTo: 1, status: 1 });
deliveryRequestSchema.index({ status: 1, createdAt: -1 });
deliveryRequestSchema.index({ 'pickupLocation.coordinates': '2dsphere' });
deliveryRequestSchema.index({ 'deliveryLocation.coordinates': '2dsphere' });
deliveryRequestSchema.index({ 'currentLocation': '2dsphere' });
deliveryRequestSchema.index({ priority: 1, createdAt: 1 });

module.exports = mongoose.model('DeliveryRequest', deliveryRequestSchema);
