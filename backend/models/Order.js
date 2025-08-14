const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['diy', 'chef'],
    required: true
  },
  recipe: {
    id: { type: String, required: true },
    title: { type: String, required: true },
    ingredients: [{
      name: { type: String, required: true },
      amount: { type: String, required: true }
    }],
    steps: [{ type: String }],
    nutrition: {
      calories: String,
      protein: String,
      carbohydrates: String,
      fat: String
    },
    servings: { type: Number, default: 2 },
    cookingTime: { type: String, default: '30 minutes' }
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'preparing', 'ready', 'picked_up', 'delivered', 'cancelled', 'completed'],
    default: 'pending'
  },
  estimatedPrice: {
    type: Number,
    required: true,
    min: 0
  },
  finalPrice: {
    type: Number,
    min: 0
  },
  deliveryAddress: {
    type: String,
    required: function() { return this.type === 'chef'; }
  },
  phone: {
    type: String,
    required: function() { return this.type === 'chef'; }
  },
  specialInstructions: {
    type: String,
    maxlength: 500
  },
  cloudKitchenId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CloudKitchen'
  },
  deliveryPartnerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  estimatedDeliveryTime: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  acceptedAt: {
    type: Date
  },
  preparedAt: {
    type: Date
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
  completedAt: {
    type: Date
  },
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  feedback: {
    type: String,
    maxlength: 1000
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'online', 'wallet'],
    default: 'cash'
  },
  deliveryFee: {
    type: Number,
    default: 0,
    min: 0
  },
  taxAmount: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

// Indexes for better query performance
orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ cloudKitchenId: 1, status: 1 });
orderSchema.index({ deliveryPartnerId: 1, status: 1 });
orderSchema.index({ status: 1, type: 1 });
orderSchema.index({ createdAt: -1 });

// Virtual for total amount
orderSchema.virtual('totalAmount').get(function() {
  return (this.finalPrice || this.estimatedPrice) + this.deliveryFee + this.taxAmount;
});

// Virtual for order duration
orderSchema.virtual('orderDuration').get(function() {
  if (this.deliveredAt && this.createdAt) {
    return Math.round((this.deliveredAt - this.createdAt) / (1000 * 60)); // in minutes
  }
  return null;
});

// Pre-save middleware to set final price if not set
orderSchema.pre('save', function(next) {
  if (!this.finalPrice && this.estimatedPrice) {
    this.finalPrice = this.estimatedPrice;
  }
  
  // Set delivery fee for chef orders
  if (this.type === 'chef' && !this.deliveryFee) {
    this.deliveryFee = 30; // Default delivery fee
  }
  
  // Calculate tax (5% GST)
  if (!this.taxAmount) {
    this.taxAmount = Math.round(((this.finalPrice || this.estimatedPrice) + this.deliveryFee) * 0.05);
  }
  
  next();
});

// Static method to get order statistics
orderSchema.statics.getOrderStats = function(userId, startDate, endDate) {
  const matchStage = { userId: new mongoose.Types.ObjectId(userId) };
  
  if (startDate && endDate) {
    matchStage.createdAt = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    };
  }
  
  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        totalSpent: { $sum: { $add: ['$finalPrice', '$deliveryFee', '$taxAmount'] } },
        avgOrderValue: { $avg: { $add: ['$finalPrice', '$deliveryFee', '$taxAmount'] } },
        diyOrders: { $sum: { $cond: [{ $eq: ['$type', 'diy'] }, 1, 0] } },
        chefOrders: { $sum: { $cond: [{ $eq: ['$type', 'chef'] }, 1, 0] } },
        completedOrders: { $sum: { $cond: [{ $in: ['$status', ['delivered', 'completed']] }, 1, 0] } },
        cancelledOrders: { $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] } }
      }
    }
  ]);
};

// Instance method to check if order can be cancelled
orderSchema.methods.canBeCancelled = function() {
  return !['delivered', 'cancelled', 'completed'].includes(this.status);
};

// Instance method to get next possible statuses
orderSchema.methods.getNextStatuses = function() {
  const statusFlow = {
    'pending': ['accepted', 'cancelled'],
    'accepted': ['preparing', 'cancelled'],
    'preparing': ['ready', 'cancelled'],
    'ready': ['picked_up'],
    'picked_up': ['delivered'],
    'delivered': [],
    'cancelled': [],
    'completed': []
  };
  
  return statusFlow[this.status] || [];
};

module.exports = mongoose.model('Order', orderSchema);
