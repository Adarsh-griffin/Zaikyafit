import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search,
  Filter,
  Heart,
  Star,
  Clock,
  MapPin,
  ShoppingCart,
  Plus,
  Minus,
  ChefHat,
  Utensils,
  Leaf,
  Award,
  Zap,
  User,
  MessageSquare,
  DollarSign
} from "lucide-react";

import mainBg from "../assests/main-bg.png";

export default function MyZaikya() {
  const [activeTab, setActiveTab] = useState("discover");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilters, setSelectedFilters] = useState([]);
  const [cart, setCart] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [featuredItems, setFeaturedItems] = useState([]);
  const [chefRequests, setChefRequests] = useState([]);
  const [showChefRequestModal, setShowChefRequestModal] = useState(false);
  const [userPreferences, setUserPreferences] = useState({});

  // Mock data initialization
  useEffect(() => {
    setRestaurants([
      {
        id: "R001",
        name: "Healthy Bowls",
        cuisine: "Healthy",
        rating: 4.8,
        deliveryTime: "25-30 min",
        distance: "1.2 km",
        image: "/api/placeholder/300/200",
        specialties: ["Vegan", "Gluten-Free"],
        avgPrice: 250,
        featured: true
      },
      {
        id: "R002",
        name: "Spice Garden",
        cuisine: "Indian",
        rating: 4.6,
        deliveryTime: "30-40 min",
        distance: "2.1 km",
        image: "/api/placeholder/300/200",
        specialties: ["North Indian", "Vegetarian"],
        avgPrice: 300,
        featured: false
      },
      {
        id: "R003",
        name: "Green Corner",
        cuisine: "Salads",
        rating: 4.7,
        deliveryTime: "20-25 min",
        distance: "0.8 km",
        image: "/api/placeholder/300/200",
        specialties: ["Organic", "Low-Calorie"],
        avgPrice: 200,
        featured: true
      }
    ]);

    setFeaturedItems([
      {
        id: "F001",
        name: "Protein Power Bowl",
        restaurant: "Healthy Bowls",
        price: 320,
        originalPrice: 380,
        rating: 4.9,
        image: "/api/placeholder/300/200",
        calories: 450,
        protein: "32g",
        description: "Quinoa, grilled chicken, avocado, and mixed greens",
        dietary: ["High Protein", "Gluten-Free"],
        prepTime: 15
      },
      {
        id: "F002",
        name: "Mediterranean Delight",
        restaurant: "Green Corner",
        price: 280,
        originalPrice: 320,
        rating: 4.8,
        image: "/api/placeholder/300/200",
        calories: 380,
        protein: "18g",
        description: "Fresh vegetables, hummus, feta cheese, and olive oil",
        dietary: ["Vegetarian", "Mediterranean"],
        prepTime: 12
      }
    ]);

    setChefRequests([
      {
        id: "CR001",
        title: "Keto-Friendly Dinner",
        description: "Looking for a low-carb, high-fat dinner for 2 people",
        budget: 800,
        servings: 2,
        dietary: ["Keto", "Low-Carb"],
        deadline: "Tonight 7 PM",
        status: "pending",
        responses: 3
      },
      {
        id: "CR002",
        title: "Birthday Cake (Sugar-Free)",
        description: "Need a diabetic-friendly birthday cake for my mom",
        budget: 1200,
        servings: 8,
        dietary: ["Sugar-Free", "Diabetic"],
        deadline: "Tomorrow 3 PM",
        status: "accepted",
        chef: "Chef Maria",
        responses: 7
      }
    ]);

    setUserPreferences({
      dietary: ["Vegetarian"],
      allergies: ["Nuts"],
      maxCalories: 600,
      preferredCuisines: ["Indian", "Mediterranean"]
    });
  }, []);

  const addToCart = (item) => {
    const existingItem = cart.find(cartItem => cartItem.id === item.id);
    if (existingItem) {
      setCart(cart.map(cartItem => 
        cartItem.id === item.id 
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      ));
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  };

  const removeFromCart = (itemId) => {
    setCart(cart.filter(item => item.id !== itemId));
  };

  const updateQuantity = (itemId, newQuantity) => {
    if (newQuantity === 0) {
      removeFromCart(itemId);
    } else {
      setCart(cart.map(item => 
        item.id === itemId ? { ...item, quantity: newQuantity } : item
      ));
    }
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const createChefRequest = (requestData) => {
    const newRequest = {
      id: `CR${Date.now()}`,
      ...requestData,
      status: "pending",
      responses: 0
    };
    setChefRequests([newRequest, ...chefRequests]);
    setShowChefRequestModal(false);
  };

  const renderDiscover = () => (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search restaurants, cuisines, or dishes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          />
        </div>
        <button className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition flex items-center gap-2">
          <Filter size={20} />
          Filters
        </button>
      </div>

      {/* Featured Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-orange-400 to-orange-600 rounded-xl p-6 text-white"
      >
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="text-2xl font-bold">Today's Special</h3>
            <p className="text-orange-100">Curated healthy meals just for you</p>
          </div>
          <Award size={32} className="text-orange-200" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {featuredItems.map((item) => (
            <motion.div
              key={item.id}
              whileHover={{ scale: 1.02 }}
              className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-4"
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-bold">{item.name}</h4>
                  <p className="text-sm text-orange-100">{item.restaurant}</p>
                </div>
                <div className="text-right">
                  <div className="font-bold">₹{item.price}</div>
                  {item.originalPrice > item.price && (
                    <div className="text-sm line-through text-orange-200">₹{item.originalPrice}</div>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-4 mb-3 text-sm">
                <div className="flex items-center gap-1">
                  <Zap size={14} />
                  {item.calories} cal
                </div>
                <div className="flex items-center gap-1">
                  <Utensils size={14} />
                  {item.protein} protein
                </div>
                <div className="flex items-center gap-1">
                  <Clock size={14} />
                  {item.prepTime} min
                </div>
              </div>
              
              <button
                onClick={() => addToCart(item)}
                className="w-full bg-white text-orange-600 py-2 rounded-lg font-medium hover:bg-orange-50 transition"
              >
                Add to Cart - ₹{item.price}
              </button>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Restaurants */}
      <div>
        <h3 className="text-xl font-bold text-gray-800 mb-4">Recommended for You</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {restaurants.map((restaurant) => (
            <motion.div
              key={restaurant.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ y: -5 }}
              className="bg-white rounded-xl shadow-lg overflow-hidden"
            >
              <div className="relative">
                <img
                  src={restaurant.image}
                  alt={restaurant.name}
                  className="w-full h-48 object-cover"
                />
                {restaurant.featured && (
                  <div className="absolute top-2 left-2 bg-orange-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                    Featured
                  </div>
                )}
                <button className="absolute top-2 right-2 p-2 bg-white bg-opacity-80 rounded-full hover:bg-white transition">
                  <Heart size={16} className="text-gray-600" />
                </button>
              </div>
              
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-bold text-gray-800">{restaurant.name}</h4>
                    <p className="text-gray-600 text-sm">{restaurant.cuisine}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="text-yellow-400" size={16} />
                    <span className="font-medium">{restaurant.rating}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 mb-3 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Clock size={14} />
                    {restaurant.deliveryTime}
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin size={14} />
                    {restaurant.distance}
                  </div>
                </div>
                
                <div className="flex items-center gap-2 mb-3">
                  {restaurant.specialties.map((specialty, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full"
                    >
                      {specialty}
                    </span>
                  ))}
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="text-sm text-gray-600">
                    Avg ₹{restaurant.avgPrice} per item
                  </div>
                  <button className="bg-orange-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-orange-600 transition">
                    View Menu
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderChefRequests = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-bold text-gray-800">Chef Requests</h3>
          <p className="text-gray-600">Get custom meals made by professional chefs</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowChefRequestModal(true)}
          className="bg-purple-500 text-white px-6 py-3 rounded-xl font-medium hover:bg-purple-600 transition flex items-center gap-2"
        >
          <Plus size={20} />
          New Request
        </motion.button>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-purple-50 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <ChefHat className="text-purple-500" size={24} />
            <div>
              <div className="font-bold text-purple-800">50+ Chefs</div>
              <div className="text-sm text-purple-600">Available in your area</div>
            </div>
          </div>
        </div>
        <div className="bg-green-50 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <Clock className="text-green-500" size={24} />
            <div>
              <div className="font-bold text-green-800">2-4 Hours</div>
              <div className="text-sm text-green-600">Average response time</div>
            </div>
          </div>
        </div>
        <div className="bg-blue-50 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <Star className="text-blue-500" size={24} />
            <div>
              <div className="font-bold text-blue-800">4.9/5</div>
              <div className="text-sm text-blue-600">Average chef rating</div>
            </div>
          </div>
        </div>
      </div>

      {/* My Requests */}
      <div>
        <h4 className="text-lg font-semibold text-gray-800 mb-4">My Requests</h4>
        <div className="space-y-4">
          {chefRequests.map((request) => (
            <motion.div
              key={request.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-purple-500"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h5 className="font-bold text-gray-800">{request.title}</h5>
                  <p className="text-gray-600 text-sm mt-1">{request.description}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  request.status === "pending" ? "bg-yellow-100 text-yellow-800" :
                  request.status === "accepted" ? "bg-green-100 text-green-800" :
                  "bg-gray-100 text-gray-800"
                }`}>
                  {request.status.toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <div className="text-sm text-gray-600">Budget</div>
                  <div className="font-semibold text-green-600">₹{request.budget}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Servings</div>
                  <div className="font-semibold">{request.servings} people</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Deadline</div>
                  <div className="font-semibold">{request.deadline}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Responses</div>
                  <div className="font-semibold text-blue-600">{request.responses} chefs</div>
                </div>
              </div>

              <div className="flex items-center gap-2 mb-4">
                {request.dietary.map((diet, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                  >
                    {diet}
                  </span>
                ))}
              </div>

              {request.status === "accepted" && request.chef && (
                <div className="bg-green-50 rounded-lg p-3 mb-4">
                  <div className="flex items-center gap-2">
                    <User size={16} className="text-green-600" />
                    <span className="font-medium text-green-800">
                      Accepted by {request.chef}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <button className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-200 transition">
                  View Details
                </button>
                {request.status === "accepted" && (
                  <button className="flex-1 bg-purple-500 text-white py-2 rounded-lg font-medium hover:bg-purple-600 transition flex items-center justify-center gap-2">
                    <MessageSquare size={16} />
                    Chat with Chef
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderCart = () => (
    <div className="space-y-6">
      <h3 className="text-xl font-bold text-gray-800">Your Cart</h3>
      
      {cart.length === 0 ? (
        <div className="bg-gray-50 rounded-xl p-8 text-center">
          <ShoppingCart className="mx-auto text-gray-400 mb-4" size={48} />
          <h4 className="text-lg font-semibold text-gray-800 mb-2">Your cart is empty</h4>
          <p className="text-gray-600 mb-4">Start adding some delicious items!</p>
          <button
            onClick={() => setActiveTab("discover")}
            className="bg-orange-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-orange-600 transition"
          >
            Browse Restaurants
          </button>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {cart.map((item) => (
              <motion.div
                key={item.id}
                layout
                className="bg-white rounded-xl p-4 shadow-lg"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-bold text-gray-800">{item.name}</h4>
                    <p className="text-gray-600 text-sm">{item.restaurant}</p>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-red-500 hover:text-red-700 transition"
                  >
                    ×
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="font-medium">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  <div className="font-bold text-green-600">
                    ₹{item.price * item.quantity}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <span className="text-lg font-semibold text-gray-800">Total</span>
              <span className="text-2xl font-bold text-green-600">₹{getTotalPrice()}</span>
            </div>
            <button className="w-full bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 transition">
              Proceed to Checkout
            </button>
          </div>
        </>
      )}
    </div>
  );

  // Chef Request Modal Component
  const ChefRequestModal = () => {
    const [formData, setFormData] = useState({
      title: "",
      description: "",
      budget: "",
      servings: "",
      dietary: [],
      deadline: ""
    });

    const handleSubmit = (e) => {
      e.preventDefault();
      createChefRequest(formData);
    };

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        onClick={(e) => e.target === e.currentTarget && setShowChefRequestModal(false)}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto"
        >
          <h3 className="text-xl font-bold text-gray-800 mb-4">Create Chef Request</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Request Title
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="e.g., Healthy dinner for 2"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                required
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                rows="3"
                placeholder="Describe what you're looking for..."
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Budget (₹)
                </label>
                <input
                  type="number"
                  required
                  value={formData.budget}
                  onChange={(e) => setFormData({...formData, budget: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Servings
                </label>
                <input
                  type="number"
                  required
                  value={formData.servings}
                  onChange={(e) => setFormData({...formData, servings: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="2"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Deadline
              </label>
              <input
                type="text"
                required
                value={formData.deadline}
                onChange={(e) => setFormData({...formData, deadline: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Tonight 7 PM"
              />
            </div>
            
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={() => setShowChefRequestModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition"
              >
                Create Request
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    );
  };

  const tabs = [
    { id: "discover", label: "Discover", icon: Search },
    { id: "chef-requests", label: "Chef Requests", icon: ChefHat },
    { id: "cart", label: "Cart", icon: ShoppingCart, badge: cart.length }
  ];

  return (
    <div 
      className="min-h-screen"
      style={{
        backgroundImage: `url(${mainBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="min-h-screen bg-gray-50 bg-opacity-90">
        {/* Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">MyZaikya</h1>
                <p className="text-gray-600">Your personalized food companion</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-sm text-gray-600">Daily Calories</div>
                  <div className="font-bold text-orange-600">1,240 / 2,000</div>
                </div>
                <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                  <User className="text-orange-600" size={20} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white border-b">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex space-x-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 py-4 px-2 border-b-2 font-medium text-sm transition-colors relative ${
                    activeTab === tab.id
                      ? "border-orange-500 text-orange-600"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <tab.icon size={16} />
                  {tab.label}
                  {tab.badge > 0 && (
                    <span className="bg-orange-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] h-5 flex items-center justify-center">
                      {tab.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-7xl mx-auto px-4 py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {activeTab === "discover" && renderDiscover()}
              {activeTab === "chef-requests" && renderChefRequests()}
              {activeTab === "cart" && renderCart()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Chef Request Modal */}
        <AnimatePresence>
          {showChefRequestModal && <ChefRequestModal />}
        </AnimatePresence>
      </div>
    </div>
  );
}
