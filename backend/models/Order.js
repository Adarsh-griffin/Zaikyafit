const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
    required: true
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  cloudKitchen: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CloudKitchen',
    required: true
  },
  deliveryPartner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  // Order items
  items: [{
    menuItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MenuItem',
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    customizations: [{
      name: String,
      value: String,
      price: Number
    }],
    itemPrice: {
      type: Number,
      required: true
    },
    totalPrice: {
      type: Number,
      required: true
    },
    specialInstructions: String
  }],
  // Pricing details
  pricing: {
    subtotal: {
      type: Number,
      required: true
    },
    deliveryFee: {
      type: Number,
      default: 0
    },
    platformFee: {
      type: Number,
      default: 0
    },
    gst: {
      type: Number,
      default: 0
    },
    discount: {
      amount: { type: Number, default: 0 },
      couponCode: String,
      description: String
    },
    total: {
      type: Number,
      required: true
    }
  },
  // Delivery details
  deliveryAddress: {
    street: String,
    city: String,
    state: String,
    pincode: String,
    landmark: String,
    coordinates: {
      lat: Number,
      lng: Number
    },
    contactPerson: String,
    contactPhone: String
  },
  // Order status and tracking
  status: {
    type: String,
    enum: [
      'placed',           // Order placed by customer
      'confirmed',        // Confirmed by cloud kitchen
      'preparing',        // Food being prepared
      'ready',           // Food ready for pickup
      'picked_up',       // Picked up by delivery partner
      'out_for_delivery', // On the way to customer
      'delivered',       // Successfully delivered
      'cancelled',       // Cancelled by customer/kitchen
      'rejected',        // Rejected by cloud kitchen
      'refunded'         // Order refunded
    ],
    default: 'placed'
  },
  statusHistory: [{
    status: String,
    timestamp: { type: Date, default: Date.now },
    note: String,
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  // Timing details
  timing: {
    placedAt: { type: Date, default: Date.now },
    confirmedAt: Date,
    preparationStartedAt: Date,
    readyAt: Date,
    pickedUpAt: Date,
    deliveredAt: Date,
    estimatedDeliveryTime: Date,
    actualPreparationTime: Number, // in minutes
    actualDeliveryTime: Number     // in minutes
  },
  // Payment details
  payment: {
    method: {
      type: String,
      enum: ['cash', 'online', 'wallet'],
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending'
    },
    transactionId: String,
    gatewayResponse: mongoose.Schema.Types.Mixed,
    paidAt: Date,
    refundAmount: Number,
    refundReason: String
  },
  // Special instructions and notes
  customerNotes: String,
  kitchenNotes: String,
  deliveryNotes: String,
  // Chef request specific (for MyZaikya)
  isChefRequest: {
    type: Boolean,
    default: false
  },
  chefRequestDetails: {
    recipeDescription: String,
    ingredients: [String],
    dietaryRestrictions: [String],
    servingSize: Number,
    spiceLevel: String,
    specialRequests: String,
    budget: Number,
    preferredChef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  // Rating and feedback
  rating: {
    food: {
      rating: { type: Number, min: 1, max: 5 },
      review: String
    },
    delivery: {
      rating: { type: Number, min: 1, max: 5 },
      review: String
    },
    overall: {
      rating: { type: Number, min: 1, max: 5 },
      review: String
    },
    ratedAt: Date
  },
  // Cancellation details
  cancellation: {
    reason: String,
    cancelledBy: {
      type: String,
      enum: ['customer', 'kitchen', 'admin', 'system']
    },
    cancelledAt: Date,
    refundEligible: { type: Boolean, default: false },
    cancellationCharge: { type: Number, default: 0 }
  },
  // Health tracking integration
  nutritionInfo: {
    totalCalories: Number,
    protein: Number,
    carbohydrates: Number,
    fat: Number,
    fiber: Number
  },
  // Loyalty points
  loyaltyPoints: {
    earned: { type: Number, default: 0 },
    redeemed: { type: Number, default: 0 }
  },
  // Order metadata
  deviceInfo: {
    platform: String, // 'web', 'android', 'ios'
    appVersion: String,
    userAgent: String
  },
  source: {
    type: String,
    enum: ['myzaikya', 'direct', 'app'],
    default: 'myzaikya'
  }
}, {
  timestamps: true
});

// Pre-save middleware to generate order number
orderSchema.pre('save', function(next) {
  if (!this.orderNumber) {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    this.orderNumber = `ZK${timestamp}${random}`.toUpperCase();
  }
  next();
});

// Method to update order status
orderSchema.methods.updateStatus = function(newStatus, note = '', updatedBy = null) {
  this.status = newStatus;
  this.statusHistory.push({
    status: newStatus,
    timestamp: new Date(),
    note,
    updatedBy
  });
  
  // Update timing based on status
  const now = new Date();
  switch (newStatus) {
    case 'confirmed':
      this.timing.confirmedAt = now;
      break;
    case 'preparing':
      this.timing.preparationStartedAt = now;
      break;
    case 'ready':
      this.timing.readyAt = now;
      if (this.timing.preparationStartedAt) {
        this.timing.actualPreparationTime = Math.round((now - this.timing.preparationStartedAt) / (1000 * 60));
      }
      break;
    case 'picked_up':
      this.timing.pickedUpAt = now;
      break;
    case 'delivered':
      this.timing.deliveredAt = now;
      if (this.timing.pickedUpAt) {
        this.timing.actualDeliveryTime = Math.round((now - this.timing.pickedUpAt) / (1000 * 60));
      }
      break;
  }
};

// Method to calculate total nutrition
orderSchema.methods.calculateNutrition = function() {
  let totalCalories = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;
  let totalFiber = 0;
  
  // This would need to be populated with menu items to work
  this.items.forEach(item => {
    if (item.menuItem && item.menuItem.nutrition) {
      const nutrition = item.menuItem.nutrition;
      const quantity = item.quantity;
      
      totalCalories += (nutrition.calories || 0) * quantity;
      totalProtein += (nutrition.protein || 0) * quantity;
      totalCarbs += (nutrition.carbohydrates || 0) * quantity;
      totalFat += (nutrition.fat || 0) * quantity;
      totalFiber += (nutrition.fiber || 0) * quantity;
    }
  });
  
  this.nutritionInfo = {
    totalCalories,
    protein: totalProtein,
    carbohydrates: totalCarbs,
    fat: totalFat,
    fiber: totalFiber
  };
};

// Method to check if order can be cancelled
orderSchema.methods.canBeCancelled = function() {
  const nonCancellableStatuses = ['picked_up', 'out_for_delivery', 'delivered', 'cancelled', 'refunded'];
  return !nonCancellableStatuses.includes(this.status);
};

// Method to calculate refund amount
orderSchema.methods.calculateRefundAmount = function() {
  if (!this.canBeCancelled()) return 0;
  
  let refundAmount = this.pricing.total;
  
  // Apply cancellation charges based on order status
  switch (this.status) {
    case 'confirmed':
    case 'preparing':
      refundAmount -= this.pricing.total * 0.1; // 10% cancellation charge
      break;
    case 'ready':
      refundAmount -= this.pricing.total * 0.2; // 20% cancellation charge
      break;
  }
  
  return Math.max(0, refundAmount);
};

// Indexes for efficient queries
orderSchema.index({ customer: 1, createdAt: -1 });
orderSchema.index({ cloudKitchen: 1, status: 1 });
orderSchema.index({ deliveryPartner: 1, status: 1 });
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ 'deliveryAddress.pincode': 1 });
orderSchema.index({ 'timing.estimatedDeliveryTime': 1 });

module.exports = mongoose.model('Order', orderSchema);
