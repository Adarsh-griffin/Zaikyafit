const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  userType: {
    type: String,
    enum: ['customer', 'cloud_kitchen', 'delivery_partner'],
    required: true
  },
  profileImage: {
    type: String,
    default: ''
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  // Customer specific fields
  addresses: [{
    type: {
      type: String,
      enum: ['home', 'work', 'other'],
      default: 'home'
    },
    street: String,
    city: String,
    state: String,
    pincode: String,
    landmark: String,
    coordinates: {
      lat: Number,
      lng: Number
    },
    isDefault: {
      type: Boolean,
      default: false
    }
  }],
  preferences: {
    allergies: [String],
    diet: {
      type: String,
      enum: ['vegetarian', 'vegan', 'non-vegetarian', ''],
      default: ''
    },
    cuisinePreferences: [String],
    spiceLevel: {
      type: String,
      enum: ['mild', 'medium', 'spicy'],
      default: 'medium'
    }
  },
  // Health tracking
  healthData: {
    height: Number, // in cm
    weight: Number, // in kg
    age: Number,
    gender: {
      type: String,
      enum: ['male', 'female', 'other']
    },
    activityLevel: {
      type: String,
      enum: ['sedentary', 'light', 'moderate', 'active', 'very_active']
    },
    bmi: Number,
    dailyCalories: Number,
    calorieSplit: {
      breakfast: { type: Number, default: 0 },
      lunch: { type: Number, default: 0 },
      dinner: { type: Number, default: 0 },
      snacks: { type: Number, default: 0 }
    }
  },
  // Loyalty and gamification
  loyaltyPoints: {
    type: Number,
    default: 0
  },
  totalOrders: {
    type: Number,
    default: 0
  },
  favoriteItems: [{
    itemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MenuItem'
    },
    kitchenId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CloudKitchen'
    }
  }],
  // Delivery Partner specific fields
  deliveryPartnerData: {
    vehicleType: {
      type: String,
      enum: ['bike', 'car', 'bicycle', 'scooter']
    },
    vehicleNumber: String,
    licenseNumber: String,
    isAvailable: {
      type: Boolean,
      default: false
    },
    currentLocation: {
      lat: Number,
      lng: Number
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    totalDeliveries: {
      type: Number,
      default: 0
    },
    earnings: {
      today: { type: Number, default: 0 },
      thisWeek: { type: Number, default: 0 },
      thisMonth: { type: Number, default: 0 },
      total: { type: Number, default: 0 }
    },
    workingHours: {
      start: String, // "09:00"
      end: String    // "22:00"
    },
    documents: {
      aadhar: String,
      license: String,
      rc: String,
      insurance: String
    }
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Calculate BMI
userSchema.methods.calculateBMI = function() {
  if (this.healthData.height && this.healthData.weight) {
    const heightInM = this.healthData.height / 100;
    this.healthData.bmi = Number((this.healthData.weight / (heightInM * heightInM)).toFixed(1));
  }
  return this.healthData.bmi;
};

// Calculate daily calories based on BMR and activity level
userSchema.methods.calculateDailyCalories = function() {
  const { weight, height, age, gender, activityLevel } = this.healthData;
  
  if (!weight || !height || !age || !gender) return null;
  
  let bmr;
  if (gender === 'male') {
    bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
  } else {
    bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
  }
  
  const activityMultipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9
  };
  
  const multiplier = activityMultipliers[activityLevel] || 1.2;
  this.healthData.dailyCalories = Math.round(bmr * multiplier);
  
  // Auto-calculate calorie split if not set
  if (!this.healthData.calorieSplit.breakfast) {
    this.healthData.calorieSplit = {
      breakfast: Math.round(this.healthData.dailyCalories * 0.25),
      lunch: Math.round(this.healthData.dailyCalories * 0.35),
      dinner: Math.round(this.healthData.dailyCalories * 0.30),
      snacks: Math.round(this.healthData.dailyCalories * 0.10)
    };
  }
  
  return this.healthData.dailyCalories;
};

// Index for location-based queries
userSchema.index({ 'deliveryPartnerData.currentLocation': '2dsphere' });
userSchema.index({ 'addresses.coordinates': '2dsphere' });

module.exports = mongoose.model('User', userSchema);
