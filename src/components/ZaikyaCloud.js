import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ChefHat, 
  ShoppingBag, 
  TrendingUp, 
  Clock, 
  Star, 
  Settings,
  Plus,
  Eye,
  Edit,
  ToggleLeft,
  ToggleRight,
  MapPin,
  Phone,
  DollarSign,
  Users,
  Package,
  Bell,
  Calendar
} from "lucide-react";

import mainBg from "../assests/main-bg.png";

export default function ZaikyaCloud() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isOpen, setIsOpen] = useState(true);
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [nearbyOrders, setNearbyOrders] = useState([]);
  const [kitchenStats, setKitchenStats] = useState({});

  // Mock data initialization
  useEffect(() => {
    setOrders([
      {
        id: "ORD001",
        customer: "John Doe",
        phone: "+91 98765 43210",
        items: [
          { name: "Butter Chicken", qty: 2, price: 320 },
          { name: "Naan", qty: 4, price: 60 }
        ],
        total: 700,
        status: "placed",
        time: "2 min ago",
        address: "Koramangala 6th Block, Bangalore",
        estimatedTime: 25
      },
      {
        id: "ORD002",
        customer: "Sarah Wilson",
        phone: "+91 87654 32109",
        items: [
          { name: "Paneer Tikka", qty: 1, price: 280 },
          { name: "Dal Makhani", qty: 1, price: 220 }
        ],
        total: 500,
        status: "preparing",
        time: "8 min ago",
        address: "Indiranagar 4th Main, Bangalore",
        estimatedTime: 15
      },
      {
        id: "ORD003",
        customer: "Mike Johnson",
        phone: "+91 76543 21098",
        items: [
          { name: "Biryani", qty: 2, price: 350 }
        ],
        total: 700,
        status: "ready",
        time: "12 min ago",
        address: "HSR Layout Sector 2, Bangalore",
        estimatedTime: 0
      }
    ]);

    setMenuItems([
      { id: "M001", name: "Butter Chicken", category: "Main Course", price: 320, available: true, orders: 45 },
      { id: "M002", name: "Paneer Tikka", category: "Appetizers", price: 280, available: true, orders: 32 },
      { id: "M003", name: "Dal Makhani", category: "Main Course", price: 220, available: true, orders: 28 },
      { id: "M004", name: "Naan", category: "Breads", price: 60, available: false, orders: 67 },
      { id: "M005", name: "Biryani", category: "Rice", price: 350, available: true, orders: 89 }
    ]);

    setNearbyOrders([
      {
        id: "NEAR001",
        customer: "Alex Thompson",
        description: "Looking for healthy vegan meal for 2 people",
        budget: 800,
        location: "Within 3km",
        dietary: "Vegan",
        time: "30 min ago",
        requests: 3
      },
      {
        id: "NEAR002",
        customer: "Lisa Chen",
        description: "Need traditional South Indian breakfast",
        budget: 400,
        location: "Within 2km",
        dietary: "Vegetarian",
        time: "45 min ago",
        requests: 1
      }
    ]);

    setKitchenStats({
      todayOrders: 23,
      todayRevenue: 8450,
      avgRating: 4.7,
      totalCustomers: 156,
      pendingOrders: 3,
      completedToday: 20
    });
  }, []);

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders(orders.map(order => 
      order.id === orderId ? { ...order, status: newStatus } : order
    ));
  };

  const toggleMenuItemAvailability = (itemId) => {
    setMenuItems(menuItems.map(item => 
      item.id === itemId ? { ...item, available: !item.available } : item
    ));
  };

  const acceptNearbyOrder = (orderId) => {
    setNearbyOrders(nearbyOrders.filter(order => order.id !== orderId));
    // Add to regular orders
    setOrders([...orders, {
      id: orderId,
      customer: nearbyOrders.find(o => o.id === orderId)?.customer,
      phone: "+91 98765 43210",
      items: [{ name: "Custom Chef Request", qty: 1, price: 500 }],
      total: 500,
      status: "confirmed",
      time: "Just now",
      address: "Custom location",
      estimatedTime: 30,
      isChefRequest: true
    }]);
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Kitchen Status Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl p-6 shadow-lg"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-800">Spice Garden Kitchen</h3>
            <p className="text-gray-600">MG Road, Bangalore</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsOpen(!isOpen)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${
              isOpen 
                ? "bg-green-500 text-white" 
                : "bg-red-500 text-white"
            }`}
          >
            {isOpen ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
            {isOpen ? "Open" : "Closed"}
          </motion.button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{kitchenStats.todayOrders}</div>
            <div className="text-sm text-gray-600">Today's Orders</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">₹{kitchenStats.todayRevenue}</div>
            <div className="text-sm text-gray-600">Today's Revenue</div>
          </div>
          <div className="text-center p-4 bg-yellow-50 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600">{kitchenStats.avgRating}</div>
            <div className="text-sm text-gray-600">Avg Rating</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{kitchenStats.totalCustomers}</div>
            <div className="text-sm text-gray-600">Total Customers</div>
          </div>
          <div className="text-center p-4 bg-orange-50 rounded-lg">
            <div className="text-2xl font-bold text-orange-600">{kitchenStats.pendingOrders}</div>
            <div className="text-sm text-gray-600">Pending Orders</div>
          </div>
          <div className="text-center p-4 bg-pink-50 rounded-lg">
            <div className="text-2xl font-bold text-pink-600">{kitchenStats.completedToday}</div>
            <div className="text-sm text-gray-600">Completed Today</div>
          </div>
        </div>
      </motion.div>

      {/* Recent Orders */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-xl p-6 shadow-lg"
      >
        <h3 className="text-xl font-bold text-gray-800 mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {orders.slice(0, 3).map((order) => (
            <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <div className="font-semibold text-gray-800">Order #{order.id}</div>
                <div className="text-sm text-gray-600">{order.customer} • ₹{order.total}</div>
              </div>
              <div className="text-right">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  order.status === "placed" ? "bg-blue-100 text-blue-800" :
                  order.status === "preparing" ? "bg-yellow-100 text-yellow-800" :
                  order.status === "ready" ? "bg-green-100 text-green-800" :
                  "bg-gray-100 text-gray-800"
                }`}>
                  {order.status.toUpperCase()}
                </span>
                <div className="text-xs text-gray-500 mt-1">{order.time}</div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );

  const renderOrders = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold text-gray-800">Order Management</h3>
        <div className="flex items-center gap-2">
          <Bell className="text-gray-400" size={20} />
          <span className="text-sm text-gray-600">Real-time updates enabled</span>
        </div>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <motion.div
            key={order.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-orange-500"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h4 className="font-bold text-gray-800">Order #{order.id}</h4>
                <p className="text-gray-600">{order.customer}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Phone size={14} className="text-gray-400" />
                  <span className="text-sm text-gray-600">{order.phone}</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-green-600">₹{order.total}</div>
                <div className="text-sm text-gray-500">{order.time}</div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  order.status === "placed" ? "bg-blue-100 text-blue-800" :
                  order.status === "preparing" ? "bg-yellow-100 text-yellow-800" :
                  order.status === "ready" ? "bg-green-100 text-green-800" :
                  "bg-gray-100 text-gray-800"
                }`}>
                  {order.status.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Order Items */}
            <div className="mb-4">
              <h5 className="font-semibold text-gray-700 mb-2">Items:</h5>
              <div className="space-y-1">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span>{item.name} x {item.qty}</span>
                    <span>₹{item.price}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery Address */}
            <div className="mb-4 flex items-center gap-2">
              <MapPin size={16} className="text-gray-400" />
              <span className="text-sm text-gray-600">{order.address}</span>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              {order.status === "placed" && (
                <div className="flex gap-2 w-full">
                  <button
                    onClick={() => updateOrderStatus(order.id, "confirmed")}
                    className="flex-1 bg-green-500 text-white py-2 rounded-lg font-medium hover:bg-green-600 transition"
                  >
                    Accept Order
                  </button>
                  <button
                    onClick={() => updateOrderStatus(order.id, "rejected")}
                    className="flex-1 bg-red-500 text-white py-2 rounded-lg font-medium hover:bg-red-600 transition"
                  >
                    Reject
                  </button>
                </div>
              )}
              {order.status === "confirmed" && (
                <button
                  onClick={() => updateOrderStatus(order.id, "preparing")}
                  className="flex-1 bg-blue-500 text-white py-2 rounded-lg font-medium hover:bg-blue-600 transition"
                >
                  Start Preparing
                </button>
              )}
              {order.status === "preparing" && (
                <button
                  onClick={() => updateOrderStatus(order.id, "ready")}
                  className="flex-1 bg-orange-500 text-white py-2 rounded-lg font-medium hover:bg-orange-600 transition"
                >
                  Mark Ready for Pickup
                </button>
              )}
              {order.status === "ready" && (
                <div className="flex-1 bg-green-100 text-green-800 py-2 px-4 rounded-lg font-medium text-center">
                  Waiting for Delivery Partner
                </div>
              )}
            </div>

            {order.isChefRequest && (
              <div className="mt-3 p-3 bg-purple-50 rounded-lg">
                <div className="text-sm font-medium text-purple-800">🍽️ Chef Request</div>
                <div className="text-sm text-purple-600">Custom meal request - please coordinate with customer</div>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );

  const renderMenu = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold text-gray-800">Menu Management</h3>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="bg-orange-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-orange-600 transition flex items-center gap-2"
        >
          <Plus size={16} />
          Add Item
        </motion.button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {menuItems.map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl p-6 shadow-lg"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h4 className="font-bold text-gray-800">{item.name}</h4>
                <p className="text-sm text-gray-600">{item.category}</p>
              </div>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => toggleMenuItemAvailability(item.id)}
                className={`p-1 rounded ${
                  item.available ? "text-green-500" : "text-gray-400"
                }`}
              >
                {item.available ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
              </motion.button>
            </div>

            <div className="flex justify-between items-center mb-4">
              <div className="text-2xl font-bold text-green-600">₹{item.price}</div>
              <div className="text-sm text-gray-600">
                {item.orders} orders this month
              </div>
            </div>

            <div className={`text-center py-2 rounded-lg text-sm font-medium ${
              item.available 
                ? "bg-green-100 text-green-800" 
                : "bg-red-100 text-red-800"
            }`}>
              {item.available ? "Available" : "Not Available"}
            </div>

            <div className="flex gap-2 mt-4">
              <button className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-200 transition flex items-center justify-center gap-1">
                <Eye size={14} />
                View
              </button>
              <button className="flex-1 bg-blue-100 text-blue-700 py-2 rounded-lg font-medium hover:bg-blue-200 transition flex items-center justify-center gap-1">
                <Edit size={14} />
                Edit
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );

  const renderNearbyOrders = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold text-gray-800">Nearby Chef Requests</h3>
        <div className="text-sm text-gray-600">
          {nearbyOrders.length} active requests in your area
        </div>
      </div>

      <div className="space-y-4">
        {nearbyOrders.map((order) => (
          <motion.div
            key={order.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl p-6 shadow-lg border border-purple-200"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h4 className="font-bold text-gray-800">🍽️ Chef Request</h4>
                <p className="text-gray-600">From: {order.customer}</p>
                <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <MapPin size={14} />
                    {order.location}
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={14} />
                    {order.time}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-green-600">₹{order.budget}</div>
                <div className="text-sm text-gray-500">Budget</div>
              </div>
            </div>

            <div className="mb-4">
              <h5 className="font-semibold text-gray-700 mb-2">Request Details:</h5>
              <p className="text-gray-600 italic">"{order.description}"</p>
              <div className="flex items-center gap-4 mt-2">
                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                  {order.dietary}
                </span>
                <span className="text-sm text-gray-600">
                  {order.requests} kitchen{order.requests > 1 ? 's' : ''} interested
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => acceptNearbyOrder(order.id)}
                className="flex-1 bg-purple-500 text-white py-3 rounded-lg font-medium hover:bg-purple-600 transition"
              >
                Accept Chef Request
              </motion.button>
              <button className="px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
                <Eye size={16} />
              </button>
            </div>
          </motion.div>
        ))}

        {nearbyOrders.length === 0 && (
          <div className="bg-gray-50 rounded-xl p-8 text-center">
            <div className="text-4xl mb-4">🔍</div>
            <h4 className="text-lg font-semibold text-gray-800 mb-2">No Chef Requests</h4>
            <p className="text-gray-600">Check back later for new custom meal requests in your area</p>
          </div>
        )}
      </div>
    </div>
  );

  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: TrendingUp },
    { id: "orders", label: "Orders", icon: ShoppingBag },
    { id: "menu", label: "Menu", icon: ChefHat },
    { id: "nearby", label: "Chef Requests", icon: Users },
    { id: "settings", label: "Settings", icon: Settings }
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
              <div className="flex items-center gap-4">
                <h1 className="text-2xl font-bold text-gray-800">ZaikyaCloud</h1>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  isOpen ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                }`}>
                  {isOpen ? "Open" : "Closed"}
                </span>
              </div>
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Star className="text-yellow-400" size={20} />
                  <span className="font-medium">{kitchenStats.avgRating}</span>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-600">Today's Revenue</div>
                  <div className="font-bold text-green-600">₹{kitchenStats.todayRevenue}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-600">Pending Orders</div>
                  <div className="font-bold text-orange-600">{kitchenStats.pendingOrders}</div>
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
                  className={`flex items-center gap-2 py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? "border-orange-500 text-orange-600"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <tab.icon size={16} />
                  {tab.label}
                  {tab.id === "orders" && kitchenStats.pendingOrders > 0 && (
                    <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1">
                      {kitchenStats.pendingOrders}
                    </span>
                  )}
                  {tab.id === "nearby" && nearbyOrders.length > 0 && (
                    <span className="bg-purple-500 text-white text-xs rounded-full px-2 py-1">
                      {nearbyOrders.length}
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
              {activeTab === "dashboard" && renderDashboard()}
              {activeTab === "orders" && renderOrders()}
              {activeTab === "menu" && renderMenu()}
              {activeTab === "nearby" && renderNearbyOrders()}
              {activeTab === "settings" && (
                <div className="bg-white rounded-xl p-6 shadow-lg">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Kitchen Settings</h3>
                  <p className="text-gray-600">Settings panel coming soon...</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
