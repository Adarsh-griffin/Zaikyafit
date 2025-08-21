const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  cloudKitchenId: {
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
    required: true,
    maxlength: 500
  },
  images: [{
    url: { type: String, required: true },
    caption: String,
    isMain: { type: Boolean, default: false }
  }],
  category: {
    type: String,
    required: true,
    enum: ['healthy_bowls', 'salads', 'protein_dishes', 'soups', 'snacks', 'beverages', 'desserts']
  },
  healthCategory: {
    type: String,
    required: true,
    enum: ['weight_loss', 'muscle_gain', 'heart_healthy', 'diabetic_friendly', 'keto', 'low_carb', 'high_protein', 'balanced']
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  discountedPrice: {
    type: Number,
    min: 0
  },
  // Nutritional information
  nutrition: {
    calories: { type: Number, required: true },
    protein: { type: Number, required: true }, // in grams
    carbohydrates: { type: Number, required: true }, // in grams
    fat: { type: Number, required: true }, // in grams
    fiber: { type: Number, default: 0 },
    sugar: { type: Number, default: 0 },
    sodium: { type: Number, default: 0 }, // in mg
    cholesterol: { type: Number, default: 0 }, // in mg
    vitamins: [String], // e.g., ['Vitamin C', 'Vitamin D']
    minerals: [String] // e.g., ['Iron', 'Calcium']
  },
  // Ingredients and allergens
  ingredients: [{
    name: { type: String, required: true },
    quantity: String,
    isOptional: { type: Boolean, default: false }
  }],
  allergens: [{
    type: String,
    enum: ['nuts', 'dairy', 'eggs', 'soy', 'wheat', 'fish', 'shellfish', 'sesame']
  }],
  dietaryInfo: {
    isVegetarian: { type: Boolean, default: false },
    isVegan: { type: Boolean, default: false },
    isGlutenFree: { type: Boolean, default: false },
    isJain: { type: Boolean, default: false },
    isOrganic: { type: Boolean, default: false },
    isKeto: { type: Boolean, default: false },
    isLowCarb: { type: Boolean, default: false },
    isHighProtein: { type: Boolean, default: false }
  },
  // Preparation details
  preparationTime: {
    type: Number, // in minutes
    required: true,
    min: 1
  },
  servingSize: {
    type: String,
    required: true // e.g., "1 bowl (300g)", "2 pieces"
  },
  cookingInstructions: [String], // For kitchen staff
  // Availability and status
  isAvailable: {
    type: Boolean,
    default: true
  },
  isHealthCertified: {
    type: Boolean,
    default: false
  },
  availableHours: {
    start: String, // "09:00"
    end: String // "22:00"
  },
  maxOrdersPerDay: {
    type: Number,
    default: 50
  },
  currentOrdersToday: {
    type: Number,
    default: 0
  },
  // Customer interaction
  rating: {
    average: { type: Number, default: 0, min: 0, max: 5 },
    count: { type: Number, default: 0 },
    breakdown: {
      5: { type: Number, default: 0 },
      4: { type: Number, default: 0 },
      3: { type: Number, default: 0 },
      2: { type: Number, default: 0 },
      1: { type: Number, default: 0 }
    }
  },
  reviews: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rating: { type: Number, min: 1, max: 5 },
    comment: String,
    createdAt: { type: Date, default: Date.now }
  }],
  // Customization options
  customizations: [{
    name: String, // e.g., "Spice Level", "Extra Protein"
    options: [{
      name: String, // e.g., "Mild", "Medium", "Spicy"
      priceModifier: { type: Number, default: 0 } // additional cost
    }],
    isRequired: { type: Boolean, default: false },
    maxSelections: { type: Number, default: 1 }
  }],
  // Performance metrics
  metrics: {
    totalOrders: { type: Number, default: 0 },
    totalRevenue: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 },
    popularityScore: { type: Number, default: 0 }, // calculated based on orders and views
    lastOrderedAt: Date
  },
  // Tags for search and filtering
  tags: [String], // e.g., ['quinoa', 'superfood', 'gluten-free', 'high-fiber']
  searchKeywords: [String], // Additional keywords for better search
  // Chef notes
  chefNotes: String,
  chefRecommendation: String,
  // Special offers
  offers: [{
    title: String,
    description: String,
    discountPercentage: Number,
    validFrom: Date,
    validTo: Date,
    isActive: { type: Boolean, default: true }
  }]
}, {
  timestamps: true
});

// Indexes for better search performance
menuItemSchema.index({ cloudKitchenId: 1, isAvailable: 1 });
menuItemSchema.index({ category: 1, healthCategory: 1 });
menuItemSchema.index({ name: 'text', description: 'text', tags: 'text' });
menuItemSchema.index({ 'dietaryInfo.isVegetarian': 1 });
menuItemSchema.index({ 'dietaryInfo.isVegan': 1 });
menuItemSchema.index({ 'nutrition.calories': 1 });
menuItemSchema.index({ price: 1 });
menuItemSchema.index({ 'rating.average': -1 });
menuItemSchema.index({ 'metrics.popularityScore': -1 });

// Virtual for effective price (with discount)
menuItemSchema.virtual('effectivePrice').get(function() {
  return this.discountedPrice || this.price;
});

// Virtual for discount percentage
menuItemSchema.virtual('discountPercentage').get(function() {
  if (this.discountedPrice && this.discountedPrice < this.price) {
    return Math.round(((this.price - this.discountedPrice) / this.price) * 100);
  }
  return 0;
});

// Method to check if item matches dietary restrictions
menuItemSchema.methods.matchesDietaryRestrictions = function(restrictions) {
  if (!restrictions || restrictions.length === 0) return true;
  
  for (const restriction of restrictions) {
    switch (restriction.toLowerCase()) {
      case 'vegetarian':
        if (!this.dietaryInfo.isVegetarian) return false;
        break;
      case 'vegan':
        if (!this.dietaryInfo.isVegan) return false;
        break;
      case 'gluten-free':
        if (!this.dietaryInfo.isGlutenFree) return false;
        break;
      case 'jain':
        if (!this.dietaryInfo.isJain) return false;
        break;
      case 'keto':
        if (!this.dietaryInfo.isKeto) return false;
        break;
      case 'low-carb':
        if (!this.dietaryInfo.isLowCarb) return false;
        break;
      case 'high-protein':
        if (!this.dietaryInfo.isHighProtein) return false;
        break;
    }
  }
  return true;
};

// Method to check if item contains allergens
menuItemSchema.methods.containsAllergens = function(userAllergens) {
  if (!userAllergens || userAllergens.length === 0) return false;
  
  return this.allergens.some(allergen => 
    userAllergens.map(a => a.toLowerCase()).includes(allergen.toLowerCase())
  );
};

// Method to update popularity score
menuItemSchema.methods.updatePopularityScore = function() {
  const recentOrderWeight = 0.4;
  const ratingWeight = 0.3;
  const totalOrderWeight = 0.3;
  
  const maxOrders = 1000; // Normalize against this
  const normalizedOrders = Math.min(this.metrics.totalOrders / maxOrders, 1);
  const normalizedRating = this.rating.average / 5;
  
  // Recent order bonus (orders in last 7 days get higher weight)
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const recentOrderBonus = this.metrics.lastOrderedAt && this.metrics.lastOrderedAt > weekAgo ? 0.2 : 0;
  
  this.metrics.popularityScore = (
    (normalizedOrders * totalOrderWeight) +
    (normalizedRating * ratingWeight) +
    recentOrderBonus
  ) * 100;
};

// Static method for search with filters
menuItemSchema.statics.searchItems = function(searchQuery, filters = {}) {
  let query = { isAvailable: true };
  
  // Text search
  if (searchQuery) {
    query.$text = { $search: searchQuery };
  }
  
  // Category filter
  if (filters.category) {
    query.category = filters.category;
  }
  
  // Health category filter
  if (filters.healthCategory) {
    query.healthCategory = filters.healthCategory;
  }
  
  // Price range filter
  if (filters.minPrice || filters.maxPrice) {
    query.price = {};
    if (filters.minPrice) query.price.$gte = filters.minPrice;
    if (filters.maxPrice) query.price.$lte = filters.maxPrice;
  }
  
  // Calorie range filter
  if (filters.minCalories || filters.maxCalories) {
    query['nutrition.calories'] = {};
    if (filters.minCalories) query['nutrition.calories'].$gte = filters.minCalories;
    if (filters.maxCalories) query['nutrition.calories'].$lte = filters.maxCalories;
  }
  
  // Dietary filters
  if (filters.isVegetarian) query['dietaryInfo.isVegetarian'] = true;
  if (filters.isVegan) query['dietaryInfo.isVegan'] = true;
  if (filters.isGlutenFree) query['dietaryInfo.isGlutenFree'] = true;
  if (filters.isKeto) query['dietaryInfo.isKeto'] = true;
  
  // Cloud kitchen filter
  if (filters.cloudKitchenId) {
    query.cloudKitchenId = filters.cloudKitchenId;
  }
  
  return this.find(query)
    .populate('cloudKitchenId', 'name address rating')
    .sort(filters.sortBy || { 'metrics.popularityScore': -1 });
};

module.exports = mongoose.model('MenuItem', menuItemSchema);
