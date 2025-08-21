import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  MapPin, 
  Clock, 
  DollarSign, 
  Star, 
  Filter,
  Search,
  RefreshCw,
  Eye,
  Heart,
  Navigation,
  Phone,
  Check,
  X
} from "lucide-react";

const NearbyOrders = ({ userType = "customer", onOrderAction }) => {
  const [nearbyOrders, setNearbyOrders] = useState([]);
  const [filters, setFilters] = useState({
    maxDistance: 5,
    minRating: 4.0,
    maxPrice: 1000,
    dietary: [],
    cuisine: []
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("distance");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);

  // Mock data for different user types
  useEffect(() => {
    loadNearbyOrders();
  }, [userType, filters, sortBy]);

  const loadNearbyOrders = () => {
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      let orders = [];
      
      if (userType === "customer") {
        orders = [
          {
            id: "nearby1",
            type: "restaurant",
            name: "Green Bowl Cafe",
            cuisine: "Healthy",
            rating: 4.8,
            distance: "1.2 km",
            estimatedTime: "25-30 min",
            specialOffers: ["20% off first order"],
            image: "/api/placeholder/300/200",
            averagePrice: 250,
            dietary: ["Vegan", "Gluten-Free"],
            popularItems: ["Buddha Bowl", "Green Smoothie"]
          },
          {
            id: "nearby2",
            type: "chef_request",
            title: "Custom Keto Meal",
            description: "Looking for a low-carb dinner for 2 people",
            customer: "Sarah M.",
            budget: 800,
            distance: "2.1 km",
            deadline: "Tonight 7 PM",
            dietary: ["Keto", "Low-Carb"],
            responses: 3
          },
          {
            id: "nearby3",
            type: "restaurant",
            name: "Spice Route",
            cuisine: "Indian",
            rating: 4.6,
            distance: "0.8 km",
            estimatedTime: "20-25 min",
            specialOffers: ["Free delivery"],
            image: "/api/placeholder/300/200",
            averagePrice: 300,
            dietary: ["Vegetarian"],
            popularItems: ["Butter Chicken", "Naan"]
          }
        ];
      } else if (userType === "cloud_kitchen") {
        orders = [
          {
            id: "cr1",
            type: "chef_request",
            title: "Healthy Family Dinner",
            description: "Need a nutritious meal for family of 4",
            customer: "John D.",
            phone: "+91 98765 43210",
            budget: 1200,
            servings: 4,
            distance: "1.5 km",
            deadline: "Tomorrow 6 PM",
            dietary: ["Vegetarian", "Low-Salt"],
            allergies: ["Nuts"],
            responses: 2,
            posted: "2 hours ago"
          },
          {
            id: "cr2",
            type: "chef_request",
            title: "Birthday Cake (Sugar-Free)",
            description: "Special diabetic-friendly birthday cake",
            customer: "Lisa W.",
            phone: "+91 87654 32109",
            budget: 1500,
            servings: 8,
            distance: "3.2 km",
            deadline: "Day after tomorrow",
            dietary: ["Sugar-Free", "Diabetic"],
            responses: 5,
            posted: "4 hours ago"
          }
        ];
      } else if (userType === "delivery_partner") {
        orders = [
          {
            id: "del1",
            type: "delivery_request",
            restaurant: "Green Bowl Cafe",
            customer: "Alex T.",
            pickup: "MG Road, Bangalore",
            delivery: "Koramangala, Bangalore",
            distance: "3.2 km",
            estimatedTime: "25 min",
            fee: 45,
            items: 3,
            priority: "normal",
            orderValue: 650
          },
          {
            id: "del2",
            type: "delivery_request",
            restaurant: "Spice Garden",
            customer: "Maria S.",
            pickup: "Brigade Road, Bangalore",
            delivery: "Indiranagar, Bangalore",
            distance: "2.8 km",
            estimatedTime: "20 min",
            fee: 55,
            items: 2,
            priority: "high",
            orderValue: 890
          }
        ];
      }
      
      setNearbyOrders(orders);
      setIsLoading(false);
    }, 1000);
  };

  const handleRefresh = () => {
    loadNearbyOrders();
  };

  const handleOrderAction = (orderId, action) => {
    if (onOrderAction) {
      onOrderAction(orderId, action);
    }
    
    // Update local state
    setNearbyOrders(orders => 
      orders.filter(order => order.id !== orderId)
    );
  };

  const filteredOrders = nearbyOrders.filter(order => {
    if (searchQuery) {
      const searchText = searchQuery.toLowerCase();
      return (
        order.name?.toLowerCase().includes(searchText) ||
        order.title?.toLowerCase().includes(searchText) ||
        order.cuisine?.toLowerCase().includes(searchText) ||
        order.description?.toLowerCase().includes(searchText)
      );
    }
    return true;
  });

  const renderCustomerView = () => (
    <div className="space-y-4">
      {filteredOrders.map((item) => (
        <motion.div
          key={item.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl p-6 shadow-lg"
        >
          {item.type === "restaurant" ? (
            <>
              <div className="flex justify-between items-start mb-4">
                <div className="flex gap-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                  <div>
                    <h4 className="font-bold text-gray-800">{item.name}</h4>
                    <p className="text-gray-600">{item.cuisine}</p>
                    <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Star className="text-yellow-400" size={14} />
                        {item.rating}
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin size={14} />
                        {item.distance}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock size={14} />
                        {item.estimatedTime}
                      </div>
                    </div>
                  </div>
                </div>
                <button className="p-2 hover:bg-gray-100 rounded-lg transition">
                  <Heart size={20} className="text-gray-400" />
                </button>
              </div>

              {item.specialOffers && (
                <div className="flex gap-2 mb-3">
                  {item.specialOffers.map((offer, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full"
                    >
                      {offer}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-600">
                  Avg ₹{item.averagePrice} per item
                </div>
                <button className="bg-orange-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-orange-600 transition">
                  Order Now
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-bold text-gray-800">🍽️ {item.title}</h4>
                  <p className="text-gray-600 text-sm">{item.description}</p>
                  <p className="text-gray-500 text-sm">By {item.customer}</p>
                </div>
                <div className="text-right">
                  <div className="font-bold text-green-600">₹{item.budget}</div>
                  <div className="text-sm text-gray-500">{item.responses} responses</div>
                </div>
              </div>

              <div className="flex items-center gap-4 mb-3 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <MapPin size={14} />
                  {item.distance}
                </div>
                <div className="flex items-center gap-1">
                  <Clock size={14} />
                  {item.deadline}
                </div>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex gap-2">
                  {item.dietary.map((diet, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full"
                    >
                      {diet}
                    </span>
                  ))}
                </div>
                <button className="bg-purple-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-purple-600 transition">
                  View Details
                </button>
              </div>
            </>
          )}
        </motion.div>
      ))}
    </div>
  );

  const renderCloudKitchenView = () => (
    <div className="space-y-4">
      {filteredOrders.map((request) => (
        <motion.div
          key={request.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-purple-500"
        >
          <div className="flex justify-between items-start mb-4">
            <div>
              <h4 className="font-bold text-gray-800">🍽️ {request.title}</h4>
              <p className="text-gray-600 text-sm mb-2">{request.description}</p>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <MapPin size={14} />
                  {request.distance} away
                </div>
                <div className="flex items-center gap-1">
                  <Clock size={14} />
                  {request.deadline}
                </div>
                <div>Posted {request.posted}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold text-green-600">₹{request.budget}</div>
              <div className="text-sm text-gray-500">{request.servings} servings</div>
              <div className="text-sm text-blue-600">{request.responses} responses</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <div className="text-sm font-medium text-gray-700 mb-1">Customer</div>
              <div className="flex items-center gap-2">
                <span>{request.customer}</span>
                <button className="text-blue-500 hover:text-blue-700">
                  <Phone size={14} />
                </button>
              </div>
            </div>
            <div>
              <div className="text-sm font-medium text-gray-700 mb-1">Dietary Requirements</div>
              <div className="flex gap-1 flex-wrap">
                {request.dietary.map((diet, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full"
                  >
                    {diet}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {request.allergies && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
              <div className="text-sm font-medium text-red-800">Allergies: {request.allergies.join(", ")}</div>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => handleOrderAction(request.id, "accept")}
              className="flex-1 bg-purple-500 text-white py-2 rounded-lg font-medium hover:bg-purple-600 transition flex items-center justify-center gap-2"
            >
              <Check size={16} />
              Accept Request
            </button>
            <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
              <Eye size={16} />
            </button>
          </div>
        </motion.div>
      ))}
    </div>
  );

  const renderDeliveryView = () => (
    <div className="space-y-4">
      {filteredOrders.map((delivery) => (
        <motion.div
          key={delivery.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`bg-white rounded-xl p-6 shadow-lg border-l-4 ${
            delivery.priority === "high" ? "border-red-500" : "border-green-500"
          }`}
        >
          <div className="flex justify-between items-start mb-4">
            <div>
              <h4 className="font-bold text-gray-800">{delivery.restaurant}</h4>
              <p className="text-gray-600">Customer: {delivery.customer}</p>
              <div className="text-sm text-gray-500">Order value: ₹{delivery.orderValue}</div>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold text-green-600">₹{delivery.fee}</div>
              <div className="text-sm text-gray-500">{delivery.items} items</div>
              {delivery.priority === "high" && (
                <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
                  High Priority
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <MapPin size={16} className="text-red-500" />
                <span className="text-sm font-medium text-gray-700">Pickup</span>
              </div>
              <p className="text-sm text-gray-600 ml-6">{delivery.pickup}</p>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <MapPin size={16} className="text-green-500" />
                <span className="text-sm font-medium text-gray-700">Delivery</span>
              </div>
              <p className="text-sm text-gray-600 ml-6">{delivery.delivery}</p>
            </div>
          </div>

          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <Navigation size={16} className="text-gray-400" />
                <span className="text-sm text-gray-600">{delivery.distance}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock size={16} className="text-gray-400" />
                <span className="text-sm text-gray-600">{delivery.estimatedTime}</span>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => handleOrderAction(delivery.id, "accept")}
              className="flex-1 bg-green-500 text-white py-2 rounded-lg font-medium hover:bg-green-600 transition flex items-center justify-center gap-2"
            >
              <Check size={16} />
              Accept Delivery
            </button>
            <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
              <X size={16} />
            </button>
          </div>
        </motion.div>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-bold text-gray-800">
            {userType === "customer" ? "Nearby Food Options" :
             userType === "cloud_kitchen" ? "Chef Requests Near You" :
             "Available Deliveries"}
          </h3>
          <p className="text-gray-600">
            {filteredOrders.length} options found within {filters.maxDistance}km
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
        >
          <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Search and Filters */}
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search..."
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

      {/* Loading State */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* Content based on user type */}
          {userType === "customer" && renderCustomerView()}
          {userType === "cloud_kitchen" && renderCloudKitchenView()}
          {userType === "delivery_partner" && renderDeliveryView()}

          {/* Empty State */}
          {filteredOrders.length === 0 && (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">🔍</div>
              <h4 className="text-lg font-semibold text-gray-800 mb-2">No results found</h4>
              <p className="text-gray-600">Try adjusting your filters or search criteria</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default NearbyOrders;
