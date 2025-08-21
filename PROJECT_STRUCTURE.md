# MyZaikya Project Structure

## 📁 Organized Folder Structure

```
src/components/
├── cloud/                    # Cloud Kitchen Components
│   ├── ZaikyaCloud.js       # Main dashboard
│   ├── ZaikyaCloudLogin.js  # Login page
│   ├── ZaikyaCloudSignup.js # Signup page
│   ├── ZaikyaCloudBMI.js    # BMI calculator
│   └── CloudKitchenProfile.js # Profile page
│
├── delivery/                 # Delivery Partner Components
│   ├── ZaikyaDeliver.js     # Main dashboard
│   ├── ZaikyaDeliverLogin.js # Login page
│   ├── ZaikyaDeliverSignup.js # Signup page
│   ├── ZaikyaDeliverBMI.js  # BMI calculator
│   └── DeliveryPartnerProfile.js # Profile page
│
├── myzaikya/                 # MyZaikya Components
│   ├── Dashboard.js         # Main dashboard (Guest + User)
│   ├── LoginPage.js         # Login page
│   ├── signupPage.js        # Signup page
│   ├── BmiEntryPage.js      # BMI entry
│   ├── AllergiesPage.js     # Allergies & preferences
│   ├── UserProfile.js       # User profile
│   ├── WhatWeOffer.js       # What we offer page
│   ├── OrderComponent.js    # Order handling component
│   └── GuestManager.js      # Guest data management utility
│
└── BackButton.js            # Shared back button component
```

## 🎯 User Flows

### MyZaikya Flow (Guest + Authenticated)
```
Home → Dashboard (Guest Mode) → [Order Food] → Login Prompt → Login/Signup → BMI → Allergies → Dashboard → Profile
```

### Cloud Kitchen Flow
```
Home → Cloud Login → Dashboard → Profile/BMI
```

### Delivery Partner Flow  
```
Home → Delivery Login → Dashboard → Profile/BMI
```

## 🆕 New Features

### Guest Mode for MyZaikya
- ✅ Browse recipes without login
- ✅ Use ingredient search and camera scanning
- ✅ Generate recipes with default nutrition values
- ✅ Temporary data storage in localStorage
- ✅ Login prompt only when ordering food
- ✅ Session tracking and favorites

### Test IDs Added
- `myzaikya-dashboard` - Main dashboard container
- `myzaikya-logo` - Logo link
- `profile-button` - Profile access button
- `logout-button` - Logout/Login button
- `guest-notice` - Guest mode notification
- `ingredient-search-input` - Search input field
- `generate-recipes-button` - Recipe generation button
- `scan-ingredients-button` - Camera scan button
- `order-food-button` - Order functionality button
- `add-to-favorites-button` - Add to favorites
- Service selection buttons on home page

### Enhanced Back Button
- ✅ Minimal design - just arrow icon
- ✅ Smart navigation based on user flow
- ✅ Hover effects and transitions
- ✅ Context-aware routing

## 📱 Guest User Experience

### What Guests Can Do:
1. **Browse Recipes** - Full recipe generation and viewing
2. **Search Ingredients** - Text search and camera scanning  
3. **Save Favorites** - Temporary storage in localStorage
4. **View Nutrition** - Default calorie calculations
5. **Explore Features** - All functionality except ordering

### What Requires Login:
1. **Order Food** - Food delivery service
2. **Personalized BMI** - Custom nutrition calculations
3. **Allergy Management** - Personal dietary restrictions
4. **Profile Management** - User account features
5. **Order History** - Past orders and preferences

## 🔧 Technical Implementation

### Guest Data Management
- `GuestManager.js` utility for guest operations
- Temporary localStorage for session data
- Smart migration when user logs in
- Session tracking and analytics

### Import Structure
- Relative imports fixed for folder structure
- Asset paths updated (../../assests/)
- BackButton shared across all components
- Modular component organization

### Order Flow
- `OrderComponent.js` handles guest → login transition
- Pending order storage for post-login completion
- Smart redirect after authentication
- User-friendly login prompts

## 🚀 Benefits

1. **Better Organization** - Clear separation of service types
2. **Guest-Friendly** - No signup barrier for exploration
3. **Professional UX** - Smooth transitions and prompts
4. **Maintainable Code** - Organized folder structure
5. **Testing Ready** - Comprehensive test IDs
6. **Scalable** - Easy to add new features per service
