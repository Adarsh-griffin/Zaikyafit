import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Star, 
  TrendingUp,
  DollarSign,
  Settings,
  Edit,
  Save,
  Bike,
  Package,
  Navigation,
  Award,
  Activity,
  Calendar
} from "lucide-react";
import BackButton from '../BackButton';
import mainBg from "../../assests/main-bg.png";
import bgimg2 from "../../assests/bgimg2.jpg";
import bgimg3 from "../../assests/bgimg3.jpg";
import zaikyafittext from "../../assests/zaikyafittext.png";

export default function DeliveryPartnerProfile() {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [partnerData, setPartnerData] = useState({
    name: 'Raj Kumar',
    email: 'rider@test.com',
    phone: '+91 98765 43210',
    vehicle: 'Bike',
    licenseNumber: 'KA05XX1234',
    address: 'Koramangala, Bangalore, Karnataka',
    joinDate: '2023-06-15',
    rating: 4.8,
    totalDeliveries: 847,
    totalEarnings: 28450,
    avgDeliveryTime: 22,
    badges: ['Fast Delivery', 'Customer Favorite', 'Safety Expert'],
    workingHours: '10:00 AM - 9:00 PM',
    preferredAreas: ['Koramangala', 'BTM Layout', 'HSR Layout', 'Indiranagar'],
    healthData: null,
    status: 'Online'
  });

  // Load data from localStorage
  useEffect(() => {
    const loadData = () => {
      try {
        const user = JSON.parse(localStorage.getItem('user')) || {};
        const deliveryBMI = JSON.parse(localStorage.getItem('deliveryPartnerBMI')) || {};
        
        setPartnerData(prev => ({
          ...prev,
          name: user.name || prev.name,
          email: user.email || prev.email,
          vehicle: user.vehicle || prev.vehicle,
          healthData: deliveryBMI
        }));
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };

    loadData();
  }, []);

  const handleInputChange = (field, value) => {
    setPartnerData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = () => {
    // Save to localStorage
    const user = JSON.parse(localStorage.getItem('user')) || {};
    const updatedUser = {
      ...user,
      name: partnerData.name,
      vehicle: partnerData.vehicle
    };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setIsEditing(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userType');
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-8 font-sans"
      style={{ backgroundImage: `url(${mainBg})`, backgroundSize: "cover" }}>

      {/* Back Button */}
      <div className="w-full max-w-7xl mx-auto mb-4">
        <BackButton customPath="/zaikyadeliver" />
      </div>

      {/* Navigation Bar */}
      <div className="w-full max-w-7xl mx-auto mb-6">
        <div className="flex justify-between items-center py-4 px-6 rounded-xl shadow-2xl"
          style={{ backgroundImage: `url(${mainBg})`, backgroundSize: "cover" }}>

          <img
            src={zaikyafittext}
            alt="ZaikyaFit Text Logo"
            className="h-12 object-contain cursor-pointer"
            onClick={() => navigate('/')}
          />

          <div className="flex gap-4">
            <button
              onClick={() => navigate('/zaikyadeliver')}
              className="text-gray-700 hover:text-orange-600 transition"
              title="Dashboard"
            >
              <Bike size={32} />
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
      <div className="w-full max-w-7xl mx-auto rounded-xl shadow-2xl overflow-hidden grid md:grid-cols-3 relative"
        style={{ backgroundImage: `url(${bgimg2})`, height: "calc(100vh - 180px)" }}>

        {/* Left Panel - Partner Info */}
        <div style={{
          backgroundImage: `url(${bgimg3})`,
          overflowY: 'hidden'
        }} className="relative z-10 flex flex-col px-8 py-6 h-full">

          <div className="space-y-6 overflow-y-auto pr-2" style={{
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            '&::-webkit-scrollbar': {
              display: 'none'
            }
          }}>
            {/* Profile Header */}
            <div className="text-center">
              <div className="w-24 h-24 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Bike size={48} className="text-white" />
              </div>
              {isEditing ? (
                <input
                  type="text"
                  value={partnerData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="text-xl font-bold text-gray-800 text-center bg-white rounded px-2 py-1 mb-2 w-full"
                />
              ) : (
                <h2 className="text-xl font-bold text-gray-800 mb-2">{partnerData.name}</h2>
              )}
              <p className="text-gray-600">{partnerData.email}</p>
              <div className={`mt-2 px-3 py-1 rounded-full text-sm font-medium ${
                partnerData.status === 'Online' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
              }`}>
                {partnerData.status}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-lg p-3 text-center">
                <div className="text-lg font-bold text-blue-600">{partnerData.rating}</div>
                <div className="text-xs text-gray-600">Rating</div>
              </div>
              <div className="bg-white rounded-lg p-3 text-center">
                <div className="text-lg font-bold text-green-600">{partnerData.totalDeliveries}</div>
                <div className="text-xs text-gray-600">Deliveries</div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                className="w-full bg-blue-500 text-white py-2 rounded-lg font-medium hover:bg-blue-600 transition flex items-center justify-center gap-2"
              >
                {isEditing ? <Save size={16} /> : <Edit size={16} />}
                {isEditing ? 'Save Changes' : 'Edit Profile'}
              </button>
              
              <button
                onClick={() => navigate('/zaikyadeliver/bmi')}
                className="w-full bg-green-500 text-white py-2 rounded-lg font-medium hover:bg-green-600 transition flex items-center justify-center gap-2"
              >
                <Activity size={16} />
                Health & BMI
              </button>

              <button
                onClick={() => navigate('/zaikyadeliver')}
                className="w-full bg-orange-500 text-white py-2 rounded-lg font-medium hover:bg-orange-600 transition flex items-center justify-center gap-2"
              >
                <Settings size={16} />
                Dashboard
              </button>
            </div>

            {/* Badges */}
            <div className="bg-white rounded-lg p-3">
              <h4 className="font-semibold text-gray-700 mb-2 text-sm">Achievements</h4>
              <div className="space-y-1">
                {partnerData.badges.map((badge, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Award size={12} className="text-yellow-500" />
                    <span className="text-xs text-gray-600">{badge}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Middle Panel - Personal Details */}
        <div className="relative z-10 bg-[#fef3e7] bg-opacity-90 h-full p-6 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            <h3 className="text-2xl font-bold text-gray-800 mb-4">Personal Information</h3>

            {/* Basic Info */}
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Mail size={20} className="text-blue-500" />
                <label className="font-semibold text-gray-700">Contact Information</label>
              </div>
              <p className="text-gray-600 mb-1">{partnerData.phone}</p>
              <p className="text-gray-600">{partnerData.email}</p>
            </div>

            {/* Vehicle Info */}
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Bike size={20} className="text-blue-500" />
                <label className="font-semibold text-gray-700">Vehicle Details</label>
              </div>
              {isEditing ? (
                <div className="space-y-2">
                  <select
                    value={partnerData.vehicle}
                    onChange={(e) => handleInputChange('vehicle', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="Bike">Bike</option>
                    <option value="Scooter">Scooter</option>
                    <option value="Bicycle">Bicycle</option>
                  </select>
                  <input
                    type="text"
                    value={partnerData.licenseNumber}
                    onChange={(e) => handleInputChange('licenseNumber', e.target.value)}
                    placeholder="License Number"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              ) : (
                <div>
                  <p className="text-gray-600 mb-1">Vehicle: {partnerData.vehicle}</p>
                  <p className="text-gray-600">License: {partnerData.licenseNumber}</p>
                </div>
              )}
            </div>

            {/* Address */}
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <MapPin size={20} className="text-blue-500" />
                <label className="font-semibold text-gray-700">Address</label>
              </div>
              {isEditing ? (
                <textarea
                  value={partnerData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg h-20"
                />
              ) : (
                <p className="text-gray-600">{partnerData.address}</p>
              )}
            </div>

            {/* Working Hours */}
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Clock size={20} className="text-blue-500" />
                <label className="font-semibold text-gray-700">Working Hours</label>
              </div>
              <p className="text-gray-600">{partnerData.workingHours}</p>
            </div>

            {/* Join Date */}
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Calendar size={20} className="text-blue-500" />
                <label className="font-semibold text-gray-700">Member Since</label>
              </div>
              <p className="text-gray-600">{new Date(partnerData.joinDate).toLocaleDateString()}</p>
            </div>
          </motion.div>
        </div>

        {/* Right Panel - Performance & Health */}
        <div className="relative z-10 bg-[#fef3e7] bg-opacity-90 h-full p-6 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            <h3 className="text-2xl font-bold text-gray-800 mb-4">Performance & Health</h3>

            {/* Delivery Metrics */}
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <h4 className="font-semibold text-gray-700 mb-3">Delivery Statistics</h4>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Earnings</span>
                  <span className="font-bold text-green-600">₹{partnerData.totalEarnings.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Avg Delivery Time</span>
                  <span className="font-bold text-blue-600">{partnerData.avgDeliveryTime} min</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Deliveries</span>
                  <span className="font-bold text-purple-600">{partnerData.totalDeliveries}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Customer Rating</span>
                  <span className="font-bold text-yellow-600">{partnerData.rating}/5</span>
                </div>
              </div>
            </div>

            {/* Health Data */}
            {partnerData.healthData ? (
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <h4 className="font-semibold text-gray-700 mb-3">Health Profile</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">BMI</span>
                    <span className="font-bold">{partnerData.healthData.bmiResult?.bmi}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Category</span>
                    <span className="font-bold">{partnerData.healthData.bmiResult?.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Daily Calories</span>
                    <span className="font-bold">{partnerData.healthData.calorieNeeds?.daily}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl p-4 shadow-sm text-center">
                <p className="text-gray-500 mb-3">No health data available</p>
                <button
                  onClick={() => navigate('/zaikyadeliver/bmi')}
                  className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition"
                >
                  Calculate BMI
                </button>
              </div>
            )}

            {/* Preferred Areas */}
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <h4 className="font-semibold text-gray-700 mb-3">Preferred Delivery Areas</h4>
              <div className="flex flex-wrap gap-2">
                {partnerData.preferredAreas.map((area, index) => (
                  <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                    {area}
                  </span>
                ))}
              </div>
            </div>

            {/* Achievement Badges */}
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <h4 className="font-semibold text-gray-700 mb-3">Achievement Badges</h4>
              <div className="grid grid-cols-1 gap-2">
                {partnerData.badges.map((badge, index) => (
                  <div key={index} className="flex items-center gap-2 p-2 bg-yellow-50 rounded-lg">
                    <Award size={16} className="text-yellow-500" />
                    <span className="text-sm font-medium text-yellow-800">{badge}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
