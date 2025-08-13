const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  cloudKitchen: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CloudKitchen',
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
  category: {
    type: String,
    required: true
  },
  subcategory: String,
  // Pricing
  price: {
    base: {
      type: Number,
      required: true,
      min: 0
    },
    discounted: {
      type: Number,
      min: 0
    },
    currency: {
      type: String,
      default: 'INR'
    }
  },
  // Nutritional information
  nutrition: {
    calories: Number,
    protein: Number, // in grams
    carbohydrates: Number, // in grams
    fat: Number, // in grams
    fiber: Number, // in grams
    sugar: Number, // in grams
    sodium: Number, // in mg
    cholesterol: Number, // in mg
    vitamins: [{
      name: String,
      amount: String
    }],
    minerals: [{
      name: String,
      amount: String
    }]
  },
  // Dietary information
  dietaryInfo: {
    isVegetarian: { type: Boolean, default: false },
    isVegan: { type: Boolean, default: false },
    isGlutenFree: { type: Boolean, default: false },
    isJain: { type: Boolean, default: false },
    isOrganic: { type: Boolean, default: false },
    spiceLevel: {
      type: String,
      enum: ['mild', 'medium', 'hot', 'very_hot'],
      default: 'medium'
    },
    allergens: [String], // e.g., ['nuts', 'dairy', 'soy']
    servingSize: String // e.g., "1 bowl", "2 pieces"
  },
  // Ingredients
  ingredients: [{
    name: {
      type: String,
      required: true
    },
    quantity: String,
    isOptional: { type: Boolean, default: false }
  }],
  // Customization options
  customizations: [{
    name: String, // e.g., "Size", "Spice Level", "Add-ons"
    type: {
      type: String,
      enum: ['radio', 'checkbox', 'dropdown'],
      default: 'radio'
    },
    required: { type: Boolean, default: false },
    options: [{
      name: String,
      price: { type: Number, default: 0 },
      isDefault: { type: Boolean, default: false }
    }]
  }],
  // Availability
  availability: {
    isAvailable: { type: Boolean, default: true },
    availableDays: [{
      type: String,
      enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
    }],
    availableHours: {
      start: String, // "09:00"
      end: String    // "22:00"
    },
    limitedQuantity: {
      total: Number,
      remaining: Number
    }
  },
  // Preparation details
  preparationTime: {
    min: { type: Number, default: 15 }, // in minutes
    max: { type: Number, default: 30 }
  },
  preparationInstructions: String,
  // Chef recommendations
  chefSpecial: { type: Boolean, default: false },
  chefNotes: String,
  // Tags and categories
  tags: [String], // e.g., ['healthy', 'protein-rich', 'low-calorie']
  mealType: [{
    type: String,
    enum: ['breakfast', 'lunch', 'dinner', 'snack', 'dessert', 'beverage']
  }],
  cuisineType: String,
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
    }
  },
  // Sales metrics
  metrics: {
    totalOrders: { type: Number, default: 0 },
    totalRevenue: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 },
    popularityScore: { type: Number, default: 0 }
  },
  // SEO and search
  searchKeywords: [String],
  // Status
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  sortOrder: { type: Number, default: 0 }
}, {
  timestamps: true
});

// Virtual for effective price (considering discounts)
menuItemSchema.virtual('effectivePrice').get(function() {
  return this.price.discounted || this.price.base;
});

// Virtual for discount percentage
menuItemSchema.virtual('discountPercentage').get(function() {
  if (this.price.discounted && this.price.discounted < this.price.base) {
    return Math.round(((this.price.base - this.price.discounted) / this.price.base) * 100);
  }
  return 0;
});

// Method to check if item is currently available
menuItemSchema.methods.isCurrentlyAvailable = function() {
  if (!this.availability.isAvailable) return false;
  
  const now = new Date();
  const dayOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][now.getDay()];
  
  // Check if available today
  if (this.availability.availableDays.length > 0 && 
      !this.availability.availableDays.includes(dayOfWeek)) {
    return false;
  }
  
  // Check time availability
  if (this.availability.availableHours.start && this.availability.availableHours.end) {
    const currentTime = now.toTimeString().slice(0, 5);
    if (currentTime < this.availability.availableHours.start || 
        currentTime > this.availability.availableHours.end) {
      return false;
    }
  }
  
  // Check limited quantity
  if (this.availability.limitedQuantity && 
      this.availability.limitedQuantity.remaining <= 0) {
    return false;
  }
  
  return true;
};

// Method to update item rating
menuItemSchema.methods.updateRating = function(newRating) {
  const totalRating = this.rating.average * this.rating.count + newRating;
  this.rating.count++;
  this.rating.average = Number((totalRating / this.rating.count).toFixed(1));
};

// Method to calculate total price with customizations
menuItemSchema.methods.calculatePrice = function(customizations = []) {
  let totalPrice = this.effectivePrice;
  
  customizations.forEach(customization => {
    const customizationOption = this.customizations
      .find(c => c.name === customization.name);
    
    if (customizationOption) {
      const selectedOption = customizationOption.options
        .find(o => o.name === customization.value);
      
      if (selectedOption) {
        totalPrice += selectedOption.price;
      }
    }
  });
  
  return totalPrice;
};

// Indexes for efficient queries
menuItemSchema.index({ cloudKitchen: 1, category: 1 });
menuItemSchema.index({ 'dietaryInfo.isVegetarian': 1 });
menuItemSchema.index({ 'dietaryInfo.isVegan': 1 });
menuItemSchema.index({ tags: 1 });
menuItemSchema.index({ mealType: 1 });
menuItemSchema.index({ 'rating.average': -1 });
menuItemSchema.index({ 'price.base': 1 });
menuItemSchema.index({ isActive: 1, 'availability.isAvailable': 1 });

module.exports = mongoose.model('MenuItem', menuItemSchema);
