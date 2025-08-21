import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  ChefHat, 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Star, 
  TrendingUp,
  Users,
  DollarSign,
  Settings,
  Edit,
  Save
} from "lucide-react";
import BackButton from '../BackButton';
import mainBg from "../../assests/main-bg.png";
import bgimg2 from "../../assests/bgimg2.jpg";
import bgimg3 from "../../assests/bgimg3.jpg";
import zaikyafittext from "../../assests/zaikyafittext.png";

export default function CloudKitchenProfile() {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [kitchenData, setKitchenData] = useState({
    name: 'Chef Kumar',
    email: 'chef@test.com',
    phone: '+91 98765 43210',
    kitchenName: 'Spice Garden Kitchen',
    address: 'MG Road, Bangalore, Karnataka',
    description: 'Authentic Indian cuisine with a modern twist. Serving fresh, healthy meals prepared with love.',
    cuisineTypes: ['Indian', 'North Indian', 'South Indian', 'Vegetarian'],
    operatingHours: '9:00 AM - 11:00 PM',
    rating: 4.7,
    totalOrders: 1247,
    revenue: 45600,
    avgOrderValue: 280,
    specialties: ['Biryani', 'Butter Chicken', 'Dal Makhani', 'Naan'],
    healthData: null
  });

  // Load data from localStorage
  useEffect(() => {
    const loadData = () => {
      try {
        const user = JSON.parse(localStorage.getItem('user')) || {};
        const kitchenBMI = JSON.parse(localStorage.getItem('kitchenOwnerBMI')) || {};
        
        setKitchenData(prev => ({
          ...prev,
          name: user.name || prev.name,
          email: user.email || prev.email,
          kitchenName: user.kitchenName || prev.kitchenName,
          healthData: kitchenBMI
        }));
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };

    loadData();
  }, []);

  const handleInputChange = (field, value) => {
    setKitchenData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = () => {
    // Save to localStorage
    const user = JSON.parse(localStorage.getItem('user')) || {};
    const updatedUser = {
      ...user,
      name: kitchenData.name,
      kitchenName: kitchenData.kitchenName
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
        <BackButton customPath="/zaikyacloud" />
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
              onClick={() => navigate('/zaikyacloud')}
              className="text-gray-700 hover:text-orange-600 transition"
              title="Dashboard"
            >
              <ChefHat size={32} />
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

        {/* Left Panel - Kitchen Info */}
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
              <div className="w-24 h-24 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <ChefHat size={48} className="text-white" />
              </div>
              {isEditing ? (
                <input
                  type="text"
                  value={kitchenData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="text-xl font-bold text-gray-800 text-center bg-white rounded px-2 py-1 mb-2 w-full"
                />
              ) : (
                <h2 className="text-xl font-bold text-gray-800 mb-2">{kitchenData.name}</h2>
              )}
              <p className="text-gray-600">{kitchenData.email}</p>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-lg p-3 text-center">
                <div className="text-lg font-bold text-orange-600">{kitchenData.rating}</div>
                <div className="text-xs text-gray-600">Rating</div>
              </div>
              <div className="bg-white rounded-lg p-3 text-center">
                <div className="text-lg font-bold text-green-600">{kitchenData.totalOrders}</div>
                <div className="text-xs text-gray-600">Orders</div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                className="w-full bg-orange-500 text-white py-2 rounded-lg font-medium hover:bg-orange-600 transition flex items-center justify-center gap-2"
              >
                {isEditing ? <Save size={16} /> : <Edit size={16} />}
                {isEditing ? 'Save Changes' : 'Edit Profile'}
              </button>
              
              <button
                onClick={() => navigate('/zaikyacloud/bmi')}
                className="w-full bg-green-500 text-white py-2 rounded-lg font-medium hover:bg-green-600 transition flex items-center justify-center gap-2"
              >
                <TrendingUp size={16} />
                Health & BMI
              </button>

              <button
                onClick={() => navigate('/zaikyacloud')}
                className="w-full bg-blue-500 text-white py-2 rounded-lg font-medium hover:bg-blue-600 transition flex items-center justify-center gap-2"
              >
                <Settings size={16} />
                Dashboard
              </button>
            </div>
          </div>
        </div>

        {/* Middle Panel - Kitchen Details */}
        <div className="relative z-10 bg-[#fef3e7] bg-opacity-90 h-full p-6 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            <h3 className="text-2xl font-bold text-gray-800 mb-4">Kitchen Information</h3>

            {/* Kitchen Name */}
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <ChefHat size={20} className="text-orange-500" />
                <label className="font-semibold text-gray-700">Kitchen Name</label>
              </div>
              {isEditing ? (
                <input
                  type="text"
                  value={kitchenData.kitchenName}
                  onChange={(e) => handleInputChange('kitchenName', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              ) : (
                <p className="text-gray-600">{kitchenData.kitchenName}</p>
              )}
            </div>

            {/* Contact Info */}
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Phone size={20} className="text-orange-500" />
                <label className="font-semibold text-gray-700">Contact</label>
              </div>
              <p className="text-gray-600 mb-1">{kitchenData.phone}</p>
              <p className="text-gray-600">{kitchenData.email}</p>
            </div>

            {/* Address */}
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <MapPin size={20} className="text-orange-500" />
                <label className="font-semibold text-gray-700">Address</label>
              </div>
              {isEditing ? (
                <textarea
                  value={kitchenData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg h-20"
                />
              ) : (
                <p className="text-gray-600">{kitchenData.address}</p>
              )}
            </div>

            {/* Operating Hours */}
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Clock size={20} className="text-orange-500" />
                <label className="font-semibold text-gray-700">Operating Hours</label>
              </div>
              <p className="text-gray-600">{kitchenData.operatingHours}</p>
            </div>

            {/* Description */}
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <label className="font-semibold text-gray-700 mb-2 block">Kitchen Description</label>
              {isEditing ? (
                <textarea
                  value={kitchenData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg h-24"
                />
              ) : (
                <p className="text-gray-600">{kitchenData.description}</p>
              )}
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

            {/* Business Metrics */}
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <h4 className="font-semibold text-gray-700 mb-3">Business Metrics</h4>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Revenue</span>
                  <span className="font-bold text-green-600">₹{kitchenData.revenue.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Avg Order Value</span>
                  <span className="font-bold text-blue-600">₹{kitchenData.avgOrderValue}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Orders</span>
                  <span className="font-bold text-purple-600">{kitchenData.totalOrders}</span>
                </div>
              </div>
            </div>

            {/* Health Data */}
            {kitchenData.healthData ? (
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <h4 className="font-semibold text-gray-700 mb-3">Health Profile</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">BMI</span>
                    <span className="font-bold">{kitchenData.healthData.bmiResult?.bmi}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Category</span>
                    <span className="font-bold">{kitchenData.healthData.bmiResult?.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Daily Calories</span>
                    <span className="font-bold">{kitchenData.healthData.calorieNeeds?.daily}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl p-4 shadow-sm text-center">
                <p className="text-gray-500 mb-3">No health data available</p>
                <button
                  onClick={() => navigate('/zaikyacloud/bmi')}
                  className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition"
                >
                  Calculate BMI
                </button>
              </div>
            )}

            {/* Specialties */}
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <h4 className="font-semibold text-gray-700 mb-3">Kitchen Specialties</h4>
              <div className="flex flex-wrap gap-2">
                {kitchenData.specialties.map((specialty, index) => (
                  <span key={index} className="px-3 py-1 bg-orange-100 text-orange-800 text-sm rounded-full">
                    {specialty}
                  </span>
                ))}
              </div>
            </div>

            {/* Cuisine Types */}
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <h4 className="font-semibold text-gray-700 mb-3">Cuisine Types</h4>
              <div className="flex flex-wrap gap-2">
                {kitchenData.cuisineTypes.map((cuisine, index) => (
                  <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                    {cuisine}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
