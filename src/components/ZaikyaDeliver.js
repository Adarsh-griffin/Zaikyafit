import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  MapPin, 
  Clock, 
  DollarSign, 
  Navigation, 
  Phone, 
  Check, 
  X, 
  Star,
  Camera,
  Settings,
  BarChart3,
  Wallet,
  Map
} from "lucide-react";

import mainBg from "../assests/main-bg.png";
import bgimg2 from "../assests/bgimg2.jpg";

export default function ZaikyaDeliver() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isOnline, setIsOnline] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [nearbyOrders, setNearbyOrders] = useState([]);
  const [activeDeliveries, setActiveDeliveries] = useState([]);
  const [earnings, setEarnings] = useState({ today: 0, week: 0, month: 0 });

  // Mock data for demonstration
  useEffect(() => {
    setNearbyOrders([
      {
        id: "ORD001",
        restaurant: "Spicy Delhi",
        customer: "John D.",
        pickup: "MG Road, Bangalore",
        delivery: "Koramangala, Bangalore",
        distance: "3.2 km",
        time: "25 min",
        fee: 45,
        items: 3,
        priority: "high"
      },
      {
        id: "ORD002",
        restaurant: "Green Bowl",
        customer: "Sarah M.",
        pickup: "Brigade Road, Bangalore",
        delivery: "Indiranagar, Bangalore",
        distance: "2.8 km",
        time: "20 min",
        fee: 35,
        items: 2,
        priority: "normal"
      },
      {
        id: "ORD003",
        restaurant: "Pizza Corner",
        customer: "Mike R.",
        pickup: "Commercial Street, Bangalore",
        delivery: "Whitefield, Bangalore",
        distance: "8.5 km",
        time: "35 min",
        fee: 75,
        items: 4,
        priority: "normal"
      }
    ]);

    setActiveDeliveries([
      {
        id: "DEL001",
        orderId: "ORD001",
        restaurant: "Spicy Delhi",
        customer: "John D.",
        phone: "+91 98765 43210",
        status: "picked_up",
        deliveryAddress: "Koramangala 6th Block, Bangalore",
        estimatedTime: "15 min",
        fee: 45
      }
    ]);

    setEarnings({
      today: 425,
      week: 2850,
      month: 12400
    });
  }, []);

  const toggleOnlineStatus = () => {
    setIsOnline(!isOnline);
    if (!isOnline && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        setCurrentLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
      });
    }
  };

  const acceptOrder = (orderId) => {
    const order = nearbyOrders.find(o => o.id === orderId);
    if (order) {
      setActiveDeliveries([...activeDeliveries, {
        ...order,
        status: "accepted",
        phone: "+91 98765 43210",
        deliveryAddress: order.delivery,
        estimatedTime: order.time,
        fee: order.fee
      }]);
      setNearbyOrders(nearbyOrders.filter(o => o.id !== orderId));
    }
  };

  const updateDeliveryStatus = (deliveryId, newStatus) => {
    setActiveDeliveries(activeDeliveries.map(delivery => 
      delivery.id === deliveryId 
        ? { ...delivery, status: newStatus }
        : delivery
    ));

    if (newStatus === "delivered") {
      const delivery = activeDeliveries.find(d => d.id === deliveryId);
      setEarnings(prev => ({
        ...prev,
        today: prev.today + delivery.fee
      }));
      setActiveDeliveries(activeDeliveries.filter(d => d.id !== deliveryId));
    }
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Status Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl p-6 shadow-lg"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-gray-800">Delivery Status</h3>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleOnlineStatus}
            className={`px-6 py-2 rounded-full font-semibold transition-all ${
              isOnline 
                ? "bg-green-500 text-white" 
                : "bg-gray-300 text-gray-700"
            }`}
          >
            {isOnline ? "Online" : "Offline"}
          </motion.button>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{activeDeliveries.length}</div>
            <div className="text-sm text-gray-600">Active Deliveries</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">₹{earnings.today}</div>
            <div className="text-sm text-gray-600">Today's Earnings</div>
          </div>
          <div className="text-center p-4 bg-orange-50 rounded-lg">
            <div className="text-2xl font-bold text-orange-600">{nearbyOrders.length}</div>
            <div className="text-sm text-gray-600">Available Orders</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">4.8</div>
            <div className="text-sm text-gray-600">Rating</div>
          </div>
        </div>
      </motion.div>

      {/* Active Deliveries */}
      {activeDeliveries.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl p-6 shadow-lg"
        >
          <h3 className="text-xl font-bold text-gray-800 mb-4">Active Deliveries</h3>
          <div className="space-y-4">
            {activeDeliveries.map((delivery) => (
              <div key={delivery.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-semibold text-gray-800">{delivery.restaurant}</h4>
                    <p className="text-sm text-gray-600">Order #{delivery.orderId}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    delivery.status === "accepted" ? "bg-blue-100 text-blue-800" :
                    delivery.status === "picked_up" ? "bg-orange-100 text-orange-800" :
                    delivery.status === "delivered" ? "bg-green-100 text-green-800" :
                    "bg-gray-100 text-gray-800"
                  }`}>
                    {delivery.status.replace("_", " ").toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-gray-400" />
                    <span className="text-sm text-gray-600">{delivery.deliveryAddress}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone size={16} className="text-gray-400" />
                    <span className="text-sm text-gray-600">{delivery.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={16} className="text-gray-400" />
                    <span className="text-sm text-gray-600">ETA: {delivery.estimatedTime}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign size={16} className="text-gray-400" />
                    <span className="text-sm text-gray-600">₹{delivery.fee}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  {delivery.status === "accepted" && (
                    <button
                      onClick={() => updateDeliveryStatus(delivery.id, "picked_up")}
                      className="flex-1 bg-blue-500 text-white py-2 rounded-lg font-medium hover:bg-blue-600 transition"
                    >
                      Mark Picked Up
                    </button>
                  )}
                  {delivery.status === "picked_up" && (
                    <button
                      onClick={() => updateDeliveryStatus(delivery.id, "delivered")}
                      className="flex-1 bg-green-500 text-white py-2 rounded-lg font-medium hover:bg-green-600 transition"
                    >
                      Mark Delivered
                    </button>
                  )}
                  <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
                    <Navigation size={16} />
                  </button>
                  <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
                    <Phone size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );

  const renderNearbyOrders = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold text-gray-800">Nearby Orders</h3>
        <div className="text-sm text-gray-600">
          {isOnline ? "Online - Receiving orders" : "Offline - Go online to see orders"}
        </div>
      </div>

      {!isOnline ? (
        <div className="bg-gray-50 rounded-xl p-8 text-center">
          <div className="text-4xl mb-4">📱</div>
          <h4 className="text-lg font-semibold text-gray-800 mb-2">Go Online to See Orders</h4>
          <p className="text-gray-600 mb-4">Switch to online mode to start receiving delivery requests</p>
          <button
            onClick={toggleOnlineStatus}
            className="bg-green-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-green-600 transition"
          >
            Go Online
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {nearbyOrders.map((order) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`bg-white rounded-xl p-6 shadow-lg border-l-4 ${
                order.priority === "high" ? "border-red-500" : "border-blue-500"
              }`}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="font-semibold text-gray-800">{order.restaurant}</h4>
                  <p className="text-sm text-gray-600">Customer: {order.customer}</p>
                  <p className="text-sm text-gray-500">Order #{order.id}</p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-green-600">₹{order.fee}</div>
                  <div className="text-sm text-gray-500">{order.items} items</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin size={16} className="text-red-500" />
                    <span className="text-sm font-medium text-gray-700">Pickup</span>
                  </div>
                  <p className="text-sm text-gray-600 ml-6">{order.pickup}</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin size={16} className="text-green-500" />
                    <span className="text-sm font-medium text-gray-700">Delivery</span>
                  </div>
                  <p className="text-sm text-gray-600 ml-6">{order.delivery}</p>
                </div>
              </div>

              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Navigation size={16} className="text-gray-400" />
                    <span className="text-sm text-gray-600">{order.distance}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={16} className="text-gray-400" />
                    <span className="text-sm text-gray-600">{order.time}</span>
                  </div>
                </div>
                {order.priority === "high" && (
                  <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
                    High Priority
                  </span>
                )}
              </div>

              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => acceptOrder(order.id)}
                  className="flex-1 bg-green-500 text-white py-3 rounded-lg font-medium hover:bg-green-600 transition flex items-center justify-center gap-2"
                >
                  <Check size={16} />
                  Accept Order
                </motion.button>
                <button className="px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
                  <X size={16} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );

  const renderEarnings = () => (
    <div className="space-y-6">
      <h3 className="text-xl font-bold text-gray-800">Earnings Overview</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-green-400 to-green-600 rounded-xl p-6 text-white"
        >
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-semibold">Today</h4>
            <Wallet size={24} />
          </div>
          <div className="text-3xl font-bold">₹{earnings.today}</div>
          <div className="text-green-100 text-sm">+12% from yesterday</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-r from-blue-400 to-blue-600 rounded-xl p-6 text-white"
        >
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-semibold">This Week</h4>
            <BarChart3 size={24} />
          </div>
          <div className="text-3xl font-bold">₹{earnings.week}</div>
          <div className="text-blue-100 text-sm">+8% from last week</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-r from-purple-400 to-purple-600 rounded-xl p-6 text-white"
        >
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-semibold">This Month</h4>
            <DollarSign size={24} />
          </div>
          <div className="text-3xl font-bold">₹{earnings.month}</div>
          <div className="text-purple-100 text-sm">+15% from last month</div>
        </motion.div>
      </div>

      {/* Detailed Breakdown */}
      <div className="bg-white rounded-xl p-6 shadow-lg">
        <h4 className="text-lg font-semibold text-gray-800 mb-4">Earning Breakdown</h4>
        <div className="space-y-4">
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-gray-600">Base Delivery Fee</span>
            <span className="font-medium">₹320</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-gray-600">Distance Bonus</span>
            <span className="font-medium">₹75</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-gray-600">Tips</span>
            <span className="font-medium">₹30</span>
          </div>
          <div className="flex justify-between items-center py-2 font-semibold text-gray-800">
            <span>Total Today</span>
            <span>₹{earnings.today}</span>
          </div>
        </div>
      </div>
    </div>
  );

  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: BarChart3 },
    { id: "orders", label: "Nearby Orders", icon: Map },
    { id: "earnings", label: "Earnings", icon: Wallet },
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
                <h1 className="text-2xl font-bold text-gray-800">ZaikyaDeliver</h1>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  isOnline ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                }`}>
                  {isOnline ? "Online" : "Offline"}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Star className="text-yellow-400" size={20} />
                  <span className="font-medium">4.8</span>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-600">Today's Earnings</div>
                  <div className="font-bold text-green-600">₹{earnings.today}</div>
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
              {activeTab === "orders" && renderNearbyOrders()}
              {activeTab === "earnings" && renderEarnings()}
              {activeTab === "settings" && (
                <div className="bg-white rounded-xl p-6 shadow-lg">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Settings</h3>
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
