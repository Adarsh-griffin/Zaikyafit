# 🍽️ Zaikya - Complete Food Platform Setup Guide

A comprehensive food delivery and health tracking platform with three main services:
- **MyZaikya**: Customer app for ordering food and requesting custom meals
- **ZaikyaCloud**: Cloud kitchen management platform
- **ZaikyaDeliver**: Delivery partner application

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### 1. Clone and Install Dependencies
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
npm run install:backend

# Or install both with one command
npm run setup
```

### 2. Environment Setup

#### Backend Configuration
```bash
cd backend
cp .env.example .env
```

Update `backend/.env` with your configuration:
```env
# Database
MONGODB_URI=mongodb://localhost:27017/zaikya
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/zaikya

# JWT Secret (change in production)
JWT_SECRET=your-super-secret-jwt-key-here-change-in-production
JWT_EXPIRES_IN=24h

# Client URL
CLIENT_URL=http://localhost:3000

# Email Configuration (optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Cloudinary for image uploads (optional)
CLOUDINARY_CLOUD_NAME=your-cloudinary-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret

# Google Maps API (optional)
GOOGLE_MAPS_API_KEY=your-google-maps-api-key

# Payment Gateway (optional)
STRIPE_SECRET_KEY=your-stripe-secret-key
STRIPE_PUBLISHABLE_KEY=your-stripe-publishable-key
```

### 3. Start the Application

#### Option A: Start Both Frontend and Backend
```bash
npm run start:fullstack
```

#### Option B: Start Separately
```bash
# Terminal 1 - Backend
npm run start:backend

# Terminal 2 - Frontend
npm start
```

### 4. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

## 📱 Application Structure

### Frontend Pages
1. **Landing Page** (`/`) - Service selection page
2. **MyZaikya** (`/myzaikya`) - Customer food ordering app
3. **ZaikyaCloud** (`/zaikyacloud`) - Cloud kitchen management
4. **ZaikyaDeliver** (`/zaikyadeliver`) - Delivery partner app
5. **Authentication** (`/login`, `/signup`) - User authentication

### Backend API Endpoints

#### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password

#### Cloud Kitchens
- `GET /api/cloud-kitchens` - Get all kitchens
- `POST /api/cloud-kitchens` - Create kitchen
- `GET /api/cloud-kitchens/:id` - Get kitchen details
- `PUT /api/cloud-kitchens/:id` - Update kitchen

#### Orders
- `POST /api/orders` - Create order
- `GET /api/orders/my-orders` - Get user orders
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id/status` - Update order status

#### Delivery
- `GET /api/delivery/requests/available` - Get available deliveries
- `POST /api/delivery/requests/:id/accept` - Accept delivery
- `PUT /api/delivery/requests/:id/status` - Update delivery status

#### Menu
- `GET /api/menu` - Get menu items
- `POST /api/menu` - Create menu item
- `GET /api/menu/popular` - Get popular items

## 🎯 Key Features

### MyZaikya (Customer App)
- **Health-focused food ordering**
- **Custom chef requests**
- **AI-powered meal recommendations**
- **Calorie tracking integration**
- **Dietary preference filters**
- **Real-time order tracking**

### ZaikyaCloud (Kitchen Management)
- **Order management dashboard**
- **Menu item management**
- **Real-time notifications**
- **Analytics and reporting**
- **Chef request acceptance**
- **Kitchen status controls**

### ZaikyaDeliver (Delivery App)
- **Nearby order browsing**
- **Route optimization**
- **Earnings tracking**
- **Real-time location sharing**
- **Order status updates**
- **Performance metrics**

## 🔧 Development

### File Structure
```
zaikya/
├── src/
│   ├── components/
│   │   ├── LandingPage.js      # Main landing page
│   │   ├── MyZaikya.js         # Customer app
│   │   ├── ZaikyaCloud.js      # Kitchen management
│   │   ├── ZaikyaDeliver.js    # Delivery app
│   │   ├── NearbyOrders.js     # Nearby orders component
│   │   └── ...
│   ├── assets/                 # Images and static files
│   └── App.js                  # Main routing
├── backend/
│   ├── models/                 # Database models
│   ├── routes/                 # API routes
│   ├── middleware/             # Auth middleware
│   └── server.js               # Express server
└── ...
```

### Database Schema

#### Users
- Customer profiles with health data
- Cloud kitchen owner details
- Delivery partner information

#### Orders
- Comprehensive order tracking
- Chef request functionality
- Nutrition information

#### Cloud Kitchens
- Kitchen management
- Menu items
- Operating hours and zones

#### Delivery Requests
- Real-time delivery tracking
- Route optimization
- Performance metrics

## 🚀 Deployment

### Frontend (Vercel/Netlify)
1. Build the project: `npm run build`
2. Deploy the `build` folder to your hosting platform
3. Set environment variables for API endpoints

### Backend (Railway/Heroku/Digital Ocean)
1. Set up environment variables
2. Deploy the `backend` folder
3. Ensure MongoDB connection is configured
4. Set up domain and SSL

### Environment Variables for Production
```env
NODE_ENV=production
MONGODB_URI=your-production-mongodb-uri
JWT_SECRET=your-production-jwt-secret
CLIENT_URL=https://your-frontend-domain.com
```

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- Rate limiting
- CORS configuration
- Helmet security headers

## 📊 Monitoring and Analytics

- Order tracking and analytics
- User behavior insights
- Kitchen performance metrics
- Delivery efficiency tracking
- Revenue analytics

## 🧪 Testing

```bash
# Run frontend tests
npm test

# Run backend tests
cd backend && npm test
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For technical support or questions:
- Check the documentation
- Open an issue on GitHub
- Contact the development team

---

## 🎉 Ready to Go!

Your Zaikya platform is now set up and ready for development. The application includes:

✅ Complete frontend with 3 service apps
✅ Full-featured backend API
✅ Database schema and models
✅ Authentication system
✅ Real-time features
✅ Mobile-responsive design
✅ Modern UI with animations

Happy coding! 🚀
