# Demo Credentials for Zaikya Platform

## 🚀 Quick Setup

To create demo accounts, run the following command in the backend directory:

```bash
cd backend
node scripts/seedDemoData.js
```

## 🔐 Demo Credentials

### 🍽️ ZaikyaCloud (Cloud Kitchen Owner)
- **Email:** `demo.chef@zaikya.com`
- **Password:** `chef123`
- **Kitchen Name:** Demo Spice Kitchen
- **Location:** Bangalore, Karnataka

**Features to Test:**
- View incoming order requests from MyZaikya customers
- Accept/decline order requests
- Update order status (preparing → ready → delivered)
- Manage kitchen profile and menu
- Track earnings and performance metrics
- Real-time notifications for new orders

### 🏍️ ZaikyaDeliver (Delivery Partner)
- **Email:** `demo.delivery@zaikya.com`
- **Password:** `delivery123`
- **Vehicle:** Bike (KA05AB1234)
- **Rating:** 4.8 ⭐ (150 deliveries completed)

**Features to Test:**
- View available delivery requests
- Accept delivery assignments
- Update delivery status and location
- Track earnings (₹450 today, ₹2,800 this week)
- Manage delivery partner profile
- Real-time order tracking

### 👤 MyZaikya (Customer) - Bonus
- **Email:** `demo.customer@zaikya.com`
- **Password:** `demo123`
- **Profile:** 28-year-old male, vegetarian, moderate activity
- **BMI:** 24.2 (Healthy range)

**Features to Test:**
- Generate AI-powered recipes using Gemini 2.5-pro
- Place "Make It Yourself" orders (saves to cookbook)
- Place "Ask Chef" orders (requests from cloud kitchens)
- Track order status in real-time
- Manage health data and dietary preferences

## 🔄 Complete Order Flow Test

1. **Customer Journey (MyZaikya):**
   - Login as demo.customer@zaikya.com
   - Generate a recipe using available ingredients
   - Choose "Ask Chef" option to place order
   - Provide delivery address and phone number

2. **Kitchen Owner Journey (ZaikyaCloud):**
   - Login as demo.chef@zaikya.com
   - View new order request notification
   - Accept the order request
   - Update status: Preparing → Ready for Pickup

3. **Delivery Partner Journey (ZaikyaDeliver):**
   - Login as demo.delivery@zaikya.com
   - View available delivery (when status = Ready)
   - Accept delivery assignment
   - Update status: Picked Up → Delivered

4. **Real-time Updates:**
   - Customer receives notifications at each status change
   - All parties can track order progress live

## 🌍 Location Details

All demo accounts are set up in **Bangalore, Karnataka** with the following areas:

- **Customer Address:** 123 MG Road, Bangalore - 560001
- **Kitchen Location:** 456 Food Street, Bangalore - 560002
- **Delivery Coverage:** Central Bangalore (560001-560003)

## 🛠️ Technical Features Demonstrated

### AI Recipe Generation (Gemini 2.5-pro)
- Smart ingredient detection via camera
- Dietary restriction filtering
- Calorie-based meal planning
- Indian cuisine specialization

### Smart Kitchen Matching
- Geolocation-based kitchen discovery
- Distance and rating-based scoring
- Real-time availability checking
- Delivery zone validation

### Real-time Order Tracking
- Socket.IO-powered live updates
- Status progression tracking
- Delivery partner location updates
- Estimated delivery times

### Complete Food Delivery Ecosystem
- Three-way platform (Customer, Kitchen, Delivery)
- End-to-end order management
- Payment integration ready
- Performance analytics

## 🧪 Testing Scenarios

### Basic Flow
1. Generate recipe → Place chef order → Kitchen accepts → Delivery pickup → Complete delivery

### Advanced Scenarios
- Test with allergies (nuts allergy is pre-configured)
- Try different meal types (breakfast, lunch, dinner)
- Test geolocation limits (orders outside delivery zones)
- Multiple order tracking simultaneously

## 🔧 Development Notes

- MongoDB must be running on localhost:27017
- Backend server on localhost:5000
- Frontend on localhost:3000
- Socket.IO enabled for real-time features
- Gemini API key required for AI recipe generation

## 🎯 Business Metrics (Demo Data)

**Demo Kitchen Performance:**
- Total Orders: 450
- Success Rate: 94.4% (425/450)
- Average Rating: 4.5/5
- Monthly Revenue: ₹75,000

**Demo Delivery Partner:**
- Total Deliveries: 150
- Rating: 4.8/5
- Monthly Earnings: ₹12,500
- Vehicle: Bike (Most efficient for Bangalore traffic)

---

Ready to test the complete Zaikya food delivery ecosystem! 🍽️🚀
