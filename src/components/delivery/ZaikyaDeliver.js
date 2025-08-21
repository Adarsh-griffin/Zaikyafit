import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { UserCircle, Camera, CameraOff, Loader2 } from 'lucide-react';
import BackButton from '../BackButton';
import { 
  MapPin, 
  Clock, 
  DollarSign, 
  Navigation, 
  Phone, 
  Check, 
  X, 
  Star,
  Settings,
  BarChart3,
  Wallet,
  Map
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import mainBg from "../../assests/main-bg.png";
import bgimg2 from "../../assests/bgimg2.jpg";
import bgimg3 from "../../assests/bgimg3.jpg";
import zaikyafittext from "../../assests/zaikyafittext.png";

export default function ZaikyaDeliver() {
  const navigate = useNavigate();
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

  const UserPreferencesPage = () => navigate("/zaikyadeliver/profile");
  const handleLogout = () => navigate("/zaikyadeliver/login");

  const renderDashboard = () => (
    <div className="space-y-6 overflow-y-auto pr-2" style={{
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
      '&::-webkit-scrollbar': {
        display: 'none'
      }
    }}>
      {/* Status Card */}
      <div>
        <label className="block text-lg font-semibold text-gray-700 mb-2">Delivery Status</label>
        <div className="flex items-center justify-between mb-4">
          <span className="text-gray-600">Go online to start receiving orders</span>
          <button
            onClick={toggleOnlineStatus}
            className={`px-6 py-2 rounded-full font-semibold transition-all ${
              isOnline 
                ? "bg-green-500 text-white" 
                : "bg-gray-300 text-gray-700"
            }`}
          >
            {isOnline ? "Online" : "Offline"}
          </button>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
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
      </div>

      {/* Active Deliveries */}
      {activeDeliveries.length > 0 && (
        <div>
          <label className="block text-lg font-semibold text-gray-700 mb-2">Active Deliveries</label>
          <div className="space-y-4">
            {activeDeliveries.map((delivery) => (
              <div key={delivery.id} className="border border-gray-200 rounded-lg p-4 bg-white">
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
        </div>
      )}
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
        <label className="block text-lg font-semibold text-gray-700 mb-2">Nearby Orders</label>
        <div className="text-sm text-gray-600 mb-4">
          {isOnline ? "Online - Receiving orders" : "Offline - Go online to see orders"}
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
              <div
                key={order.id}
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
                  <button
                    onClick={() => acceptOrder(order.id)}
                    className="flex-1 bg-green-500 text-white py-3 rounded-lg font-medium hover:bg-green-600 transition flex items-center justify-center gap-2"
                  >
                    <Check size={16} />
                    Accept Order
                  </button>
                  <button className="px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
                    <X size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderEarnings = () => (
    <div className="space-y-6 overflow-y-auto pr-2" style={{
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
      '&::-webkit-scrollbar': {
        display: 'none'
      }
    }}>
      <div>
        <label className="block text-lg font-semibold text-gray-700 mb-2">Earnings Overview</label>
        
        <div className="grid grid-cols-1 gap-4 mb-6">
          <div className="bg-gradient-to-r from-green-400 to-green-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold">Today</h4>
              <Wallet size={24} />
            </div>
            <div className="text-3xl font-bold">₹{earnings.today}</div>
            <div className="text-green-100 text-sm">+12% from yesterday</div>
          </div>

          <div className="bg-gradient-to-r from-blue-400 to-blue-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold">This Week</h4>
              <BarChart3 size={24} />
            </div>
            <div className="text-3xl font-bold">₹{earnings.week}</div>
            <div className="text-blue-100 text-sm">+8% from last week</div>
          </div>

          <div className="bg-gradient-to-r from-purple-400 to-purple-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold">This Month</h4>
              <DollarSign size={24} />
            </div>
            <div className="text-3xl font-bold">₹{earnings.month}</div>
            <div className="text-purple-100 text-sm">+15% from last month</div>
          </div>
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
    </div>
  );

  const tabs = [
    { id: "dashboard", label: "Dashboard" },
    { id: "orders", label: "Nearby Orders" },
    { id: "earnings", label: "Earnings" },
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
              <label className="block text-lg font-semibold text-gray-700 mb-2">ZaikyaDeliver Dashboard</label>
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
                  </button>
                ))}
              </div>
            </div>

            {/* Status Display */}
            <div className="bg-white rounded-xl p-4 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-gray-700 font-medium">Status:</span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  isOnline ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                }`}>
                  {isOnline ? "Online" : "Offline"}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-gray-700 font-medium">Today's Earnings:</span>
                <span className="font-bold text-green-600">₹{earnings.today}</span>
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
              {activeTab === "orders" && renderNearbyOrders()}
              {activeTab === "earnings" && renderEarnings()}
              {activeTab === "health" && (
                <div className="space-y-6 overflow-y-auto pr-2" style={{
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none',
                  '&::-webkit-scrollbar': {
                    display: 'none'
                  }
                }}>
                  <div>
                    <label className="block text-lg font-semibold text-gray-700 mb-2">Health & Fitness</label>
                    <p className="text-gray-600 mb-4">Monitor your health for optimal delivery performance</p>

                    <div className="bg-white rounded-xl p-6 shadow-lg mb-4">
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">BMI Calculator</h3>
                      <p className="text-gray-600 mb-4">Calculate your BMI and get personalized nutrition recommendations for delivery work.</p>
                      <button
                        onClick={() => navigate("/zaikyadeliver/bmi")}
                        className="bg-gradient-to-r from-blue-400 to-blue-500 text-white py-3 px-6 rounded-xl font-semibold hover:from-blue-500 hover:to-blue-600 transition-all shadow-lg"
                      >
                        Calculate BMI
                      </button>
                    </div>

                    <div className="bg-white rounded-xl p-6 shadow-lg">
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">Health Tips for Delivery Partners</h3>
                      <ul className="space-y-2 text-sm text-gray-700">
                        <li>• Stay hydrated during deliveries</li>
                        <li>• Take regular breaks to avoid fatigue</li>
                        <li>• Maintain proper posture while riding</li>
                        <li>• Eat nutritious meals for sustained energy</li>
                        <li>• Get adequate sleep for safety</li>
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
