import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { UserCircle, Camera, CameraOff, Loader2 } from 'lucide-react';
import BackButton from '../BackButton';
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
import { useNavigate } from "react-router-dom";

import mainBg from "../../assests/main-bg.png";
import bgimg2 from "../../assests/bgimg2.jpg";
import bgimg3 from "../../assests/bgimg3.jpg";
import zaikyafittext from "../../assests/zaikyafittext.png";

export default function ZaikyaCloud() {
  const navigate = useNavigate();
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

  const UserPreferencesPage = () => navigate("/zaikyacloud/profile");
  const handleLogout = () => navigate("/zaikyacloud/login");

  const renderDashboard = () => (
    <div className="space-y-6 overflow-y-auto pr-2" style={{
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
      '&::-webkit-scrollbar': {
        display: 'none'
      }
    }}>
      {/* Kitchen Status */}
      <div>
        <label className="block text-lg font-semibold text-gray-700 mb-2">Kitchen Status</label>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold text-gray-800">Spice Garden Kitchen</h3>
            <p className="text-gray-600">MG Road, Bangalore</p>
          </div>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${
              isOpen 
                ? "bg-green-500 text-white" 
                : "bg-red-500 text-white"
            }`}
          >
            {isOpen ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
            {isOpen ? "Open" : "Closed"}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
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
            <div className="text-2xl font-bold text-purple-600">{kitchenStats.pendingOrders}</div>
            <div className="text-sm text-gray-600">Pending Orders</div>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div>
        <label className="block text-lg font-semibold text-gray-700 mb-2">Recent Activity</label>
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
      </div>
    </div>
  );

  const renderOrders = () => (
    <div className="space-y-6 overflow-y-auto pr-2" style={{
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
      '&::-webkit-scrollbar': {
        display: 'none'
      }
    }}>
      <div>
        <label className="block text-lg font-semibold text-gray-700 mb-2">Order Management</label>
        <div className="flex items-center gap-2 mb-4">
          <Bell className="text-gray-400" size={20} />
          <span className="text-sm text-gray-600">Real-time updates enabled</span>
        </div>

        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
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
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderMenu = () => (
    <div className="space-y-6 overflow-y-auto pr-2" style={{
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
      '&::-webkit-scrollbar': {
        display: 'none'
      }
    }}>
      <div>
        <div className="flex justify-between items-center mb-4">
          <label className="block text-lg font-semibold text-gray-700">Menu Management</label>
          <button className="bg-orange-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-orange-600 transition flex items-center gap-2">
            <Plus size={16} />
            Add Item
          </button>
        </div>

        <div className="space-y-4">
          {menuItems.map((item) => (
            <div key={item.id} className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="font-bold text-gray-800">{item.name}</h4>
                  <p className="text-sm text-gray-600">{item.category}</p>
                </div>
                <button
                  onClick={() => toggleMenuItemAvailability(item.id)}
                  className={`p-1 rounded ${
                    item.available ? "text-green-500" : "text-gray-400"
                  }`}
                >
                  {item.available ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
                </button>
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
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderNearbyOrders = () => (
    <div className="space-y-6 overflow-y-auto pr-2" style={{
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
      '&::-webkit-scrollbar': {
        display: 'none'
      }
    }}>
      <div>
        <label className="block text-lg font-semibold text-gray-700 mb-2">Nearby Chef Requests</label>
        <div className="text-sm text-gray-600 mb-4">
          {nearbyOrders.length} active requests in your area
        </div>

        <div className="space-y-4">
          {nearbyOrders.map((order) => (
            <div
              key={order.id}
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
                <button
                  onClick={() => acceptNearbyOrder(order.id)}
                  className="flex-1 bg-purple-500 text-white py-3 rounded-lg font-medium hover:bg-purple-600 transition"
                >
                  Accept Chef Request
                </button>
                <button className="px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
                  <Eye size={16} />
                </button>
              </div>
            </div>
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
    </div>
  );

  const tabs = [
    { id: "dashboard", label: "Dashboard" },
    { id: "orders", label: "Orders" },
    { id: "menu", label: "Menu" },
    { id: "nearby", label: "Chef Requests" },
    { id: "health", label: "Health & BMI" }
  ];

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-8 font-sans"
      style={{ backgroundImage: `url(${mainBg})`, backgroundSize: "cover" }}>

      {/* Back Button */}
      <div className="w-full max-w-7xl mx-auto mb-4">
        <BackButton />
      </div>

      {/* Navigation Bar */}
      <div className="w-full max-w-7xl mx-auto mb-6">
        <div className="flex justify-between items-center py-4 px-6 rounded-xl shadow-2xl"
          style={{ backgroundImage: `url(${mainBg})`, backgroundSize: "cover" }}>

          <Link to="/">
            <img
              src={zaikyafittext}
              alt="ZaikyaFit Text Logo"
              className="h-12 object-contain cursor-pointer"
            />
          </Link>

          <div className="flex gap-4">
            <button
              onClick={UserPreferencesPage}
              className="text-gray-700 hover:text-orange-600 transition"
              title="User Profile"
            >
              <UserCircle size={32} />
            </button>
            <button
              onClick={handleLogout}
              className="bg-[#2f2f2f] text-white px-6 py-1 text-lg rounded-full hover:bg-black transition font-medium"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="w-full max-w-7xl mx-auto rounded-xl shadow-2xl overflow-hidden grid md:grid-cols-2 relative"
        style={{ backgroundImage: `url(${bgimg2})`, height: "calc(100vh - 180px)" }}>

        {/* Left Panel - Navigation */}
        <div style={{
          backgroundImage: `url(${bgimg3})`,
          overflowY: 'hidden'
        }} className="relative z-10 flex flex-col px-10 py-8 h-full">

          <div className="space-y-6 overflow-y-auto pr-2" style={{
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            '&::-webkit-scrollbar': {
              display: 'none'
            }
          }}>
            {/* Tab Navigation */}
            <div>
              <label className="block text-lg font-semibold text-gray-700 mb-2">ZaikyaCloud Dashboard</label>
              <div className="space-y-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full text-left px-4 py-3 rounded-xl transition-all ${
                      activeTab === tab.id
                        ? "bg-orange-500 text-white shadow-md"
                        : "bg-white text-gray-700 hover:bg-orange-50"
                    }`}
                  >
                    {tab.label}
                    {tab.id === "orders" && kitchenStats.pendingOrders > 0 && (
                      <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-1">
                        {kitchenStats.pendingOrders}
                      </span>
                    )}
                    {tab.id === "nearby" && nearbyOrders.length > 0 && (
                      <span className="ml-2 bg-purple-500 text-white text-xs rounded-full px-2 py-1">
                        {nearbyOrders.length}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Status Display */}
            <div className="bg-white rounded-xl p-4 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-gray-700 font-medium">Kitchen Status:</span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  isOpen ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                }`}>
                  {isOpen ? "Open" : "Closed"}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-gray-700 font-medium">Today's Revenue:</span>
                <span className="font-bold text-green-600">₹{kitchenStats.todayRevenue}</span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-gray-700 font-medium">Pending Orders:</span>
                <span className="font-bold text-orange-600">{kitchenStats.pendingOrders}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel - Content */}
        <div className="relative z-10 bg-[#fef3e7] bg-opacity-90 h-full p-8 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              {activeTab === "dashboard" && renderDashboard()}
              {activeTab === "orders" && renderOrders()}
              {activeTab === "menu" && renderMenu()}
              {activeTab === "nearby" && renderNearbyOrders()}
              {activeTab === "health" && (
                <div className="space-y-6 overflow-y-auto pr-2" style={{
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none',
                  '&::-webkit-scrollbar': {
                    display: 'none'
                  }
                }}>
                  <div>
                    <label className="block text-lg font-semibold text-gray-700 mb-2">Health & Nutrition</label>
                    <p className="text-gray-600 mb-4">Understand nutrition to create healthier menu options</p>

                    <div className="bg-white rounded-xl p-6 shadow-lg mb-4">
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">BMI Calculator</h3>
                      <p className="text-gray-600 mb-4">Calculate your BMI and get insights for creating health-conscious menu items.</p>
                      <button
                        onClick={() => navigate("/zaikyacloud/bmi")}
                        className="bg-gradient-to-r from-green-400 to-green-500 text-white py-3 px-6 rounded-xl font-semibold hover:from-green-500 hover:to-green-600 transition-all shadow-lg"
                      >
                        Calculate BMI
                      </button>
                    </div>

                    <div className="bg-white rounded-xl p-6 shadow-lg">
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">Healthy Kitchen Tips</h3>
                      <ul className="space-y-2 text-sm text-gray-700">
                        <li>• Use healthier cooking methods (grilling, steaming)</li>
                        <li>• Offer portion size options</li>
                        <li>• Include nutritional information</li>
                        <li>• Add vegetarian and vegan options</li>
                        <li>• Use fresh, local ingredients when possible</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
