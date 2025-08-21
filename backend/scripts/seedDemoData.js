const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const CloudKitchen = require('../models/CloudKitchen');
require('dotenv').config();

async function seedDemoData() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/zaikya');
    console.log('Connected to MongoDB');

    // Clear existing demo data
    await User.deleteMany({ email: { $in: ['demo.chef@zaikya.com', 'demo.delivery@zaikya.com', 'demo.customer@zaikya.com'] } });
    await CloudKitchen.deleteMany({ name: { $regex: /demo/i } });

    console.log('Cleared existing demo data');

    // Create demo customer
    const demoCustomer = new User({
      name: 'Demo Customer',
      email: 'demo.customer@zaikya.com',
      password: 'demo123',
      phone: '+91 9876543210',
      userType: 'customer',
      isVerified: true,
      addresses: [{
        type: 'home',
        street: '123 MG Road',
        city: 'Bangalore',
        state: 'Karnataka',
        pincode: '560001',
        landmark: 'Near Metro Station',
        coordinates: { lat: 12.9716, lng: 77.5946 },
        isDefault: true
      }],
      preferences: {
        allergies: ['nuts'],
        diet: 'vegetarian',
        cuisinePreferences: ['Indian', 'Continental'],
        spiceLevel: 'medium'
      },
      healthData: {
        height: 170,
        weight: 70,
        age: 28,
        gender: 'male',
        activityLevel: 'moderate',
        bmi: 24.2,
        dailyCalories: 2200,
        calorieSplit: {
          breakfast: 550,
          lunch: 770,
          dinner: 660,
          snacks: 220
        }
      }
    });

    // Create demo chef/cloud kitchen owner
    const demoChef = new User({
      name: 'Chef Ravi Kumar',
      email: 'demo.chef@zaikya.com',
      password: 'chef123',
      phone: '+91 9876543211',
      userType: 'cloud_kitchen',
      isVerified: true
    });

    // Create demo delivery partner
    const demoDelivery = new User({
      name: 'Delivery Partner Raj',
      email: 'demo.delivery@zaikya.com',
      password: 'delivery123',
      phone: '+91 9876543212',
      userType: 'delivery_partner',
      isVerified: true,
      deliveryPartnerData: {
        vehicleType: 'bike',
        vehicleNumber: 'KA05AB1234',
        licenseNumber: 'KA051234567890',
        isAvailable: true,
        currentLocation: { lat: 12.9716, lng: 77.5946 },
        rating: 4.8,
        totalDeliveries: 150,
        earnings: {
          today: 450,
          thisWeek: 2800,
          thisMonth: 12500,
          total: 45000
        },
        workingHours: {
          start: '09:00',
          end: '22:00'
        },
        documents: {
          aadhar: 'AADHAR123456789',
          license: 'LICENSE123456',
          rc: 'RC123456',
          insurance: 'INS123456'
        }
      }
    });

    // Save all users
    await demoCustomer.save();
    await demoChef.save();
    await demoDelivery.save();

    console.log('Demo users created successfully');

    // Create demo cloud kitchen
    const demoKitchen = new CloudKitchen({
      ownerId: demoChef._id,
      owner: demoChef._id,
      name: 'Demo Spice Kitchen',
      description: 'Authentic Indian cuisine with a modern twist. Specializing in healthy, flavorful dishes made with fresh ingredients.',
      images: [{
        url: 'https://via.placeholder.com/600x400?text=Demo+Kitchen',
        caption: 'Kitchen Interior'
      }],
      logo: 'https://via.placeholder.com/200x200?text=Logo',
      address: {
        street: '456 Food Street',
        city: 'Bangalore',
        state: 'Karnataka',
        pincode: '560002',
        landmark: 'Near Commercial Street',
        coordinates: { lat: 12.9716, lng: 77.5946 }
      },
      contactInfo: {
        phone: '+91 9876543211',
        email: 'demo.chef@zaikya.com',
        whatsapp: '+91 9876543211'
      },
      businessInfo: {
        gstNumber: 'GST123456789',
        fssaiLicense: 'FSSAI123456789',
        businessLicense: 'BL123456789',
        panNumber: 'PAN123456789'
      },
      cuisineTypes: ['Indian', 'North Indian', 'South Indian', 'Continental'],
      specialties: ['Biryani', 'Curries', 'Healthy Bowls', 'Grilled Items'],
      dietaryOptions: {
        vegetarian: true,
        vegan: true,
        glutenFree: false,
        jain: true,
        organic: true
      },
      operatingHours: {
        monday: { open: '09:00', close: '22:00', isOpen: true },
        tuesday: { open: '09:00', close: '22:00', isOpen: true },
        wednesday: { open: '09:00', close: '22:00', isOpen: true },
        thursday: { open: '09:00', close: '22:00', isOpen: true },
        friday: { open: '09:00', close: '23:00', isOpen: true },
        saturday: { open: '09:00', close: '23:00', isOpen: true },
        sunday: { open: '10:00', close: '22:00', isOpen: true }
      },
      deliveryZones: [
        {
          name: 'Central Bangalore',
          pincode: '560001',
          deliveryFee: 30,
          minimumOrder: 200,
          estimatedTime: 35
        },
        {
          name: 'MG Road Area',
          pincode: '560002',
          deliveryFee: 25,
          minimumOrder: 150,
          estimatedTime: 30
        },
        {
          name: 'Commercial Street',
          pincode: '560003',
          deliveryFee: 40,
          minimumOrder: 250,
          estimatedTime: 45
        }
      ],
      status: 'online',
      isActive: true,
      isVerified: true,
      isCurrentlyOpen: true,
      rating: {
        average: 4.5,
        count: 128,
        breakdown: {
          5: 65,
          4: 45,
          3: 15,
          2: 2,
          1: 1
        }
      },
      metrics: {
        totalOrders: 450,
        completedOrders: 425,
        cancelledOrders: 25,
        averagePreparationTime: 35,
        revenue: {
          today: 2500,
          thisWeek: 18000,
          thisMonth: 75000,
          total: 285000
        }
      },
      menuCategories: [
        { name: 'Healthy Bowls', description: 'Nutritious and balanced meals', isActive: true, sortOrder: 1 },
        { name: 'Traditional Curries', description: 'Authentic Indian curries', isActive: true, sortOrder: 2 },
        { name: 'Grilled & Roasted', description: 'Healthy grilled options', isActive: true, sortOrder: 3 },
        { name: 'Beverages', description: 'Fresh juices and drinks', isActive: true, sortOrder: 4 }
      ],
      packagingOptions: {
        ecofriendly: true,
        customBranding: true,
        specialInstructions: 'Use biodegradable packaging for all orders'
      },
      socialMedia: {
        instagram: '@demospicekitchen',
        facebook: 'Demo Spice Kitchen',
        website: 'https://demospicekitchen.com'
      },
      subscriptionPlan: 'premium',
      subscriptionExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
      commissionRate: 15
    });

    await demoKitchen.save();
    console.log('Demo cloud kitchen created successfully');

    console.log('\n=== DEMO CREDENTIALS CREATED SUCCESSFULLY ===\n');
    
    console.log('🍽️  ZAIKYA CLOUD (Kitchen Owner):');
    console.log('   Email: demo.chef@zaikya.com');
    console.log('   Password: chef123');
    console.log('   Kitchen: Demo Spice Kitchen');
    console.log('   Features: Accept orders, manage menu, track deliveries\n');
    
    console.log('🏍️  ZAIKYA DELIVER (Delivery Partner):');
    console.log('   Email: demo.delivery@zaikya.com');
    console.log('   Password: delivery123');
    console.log('   Vehicle: Bike (KA05AB1234)');
    console.log('   Features: Accept deliveries, track orders, earnings\n');
    
    console.log('👤  MYZAIKYA (Customer):');
    console.log('   Email: demo.customer@zaikya.com');
    console.log('   Password: demo123');
    console.log('   Features: Place orders, track deliveries, recipes\n');

    console.log('📍 All demo accounts are located in Bangalore, Karnataka');
    console.log('💡 Use these credentials to test the complete food delivery flow!');

    process.exit(0);

  } catch (error) {
    console.error('Error seeding demo data:', error);
    process.exit(1);
  }
}

// Run the seed script
seedDemoData();
