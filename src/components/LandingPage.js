import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, Star, Clock, MapPin, Users, TrendingUp } from "lucide-react";

import mainBg from "../assests/main-bg.png";
import bgimg2 from "../assests/bgimg2.jpg";

export default function LandingPage() {
  const navigate = useNavigate();
  const [activeService, setActiveService] = useState(0);

  const services = [
    {
      id: "myzaikya",
      title: "MyZaikya",
      subtitle: "Food & Health Companion",
      description: "Order healthy meals or request custom chef-made dishes tailored to your dietary needs and health goals.",
      features: ["AI-Powered Meal Planning", "Custom Chef Requests", "Health Tracking", "Nutritional Analysis"],
      color: "from-orange-400 to-orange-600",
      bgColor: "bg-orange-50",
      route: "/myzaikya",
      icon: "🍽️",
      stats: { users: "50K+", rating: "4.8", orders: "1M+" }
    },
    {
      id: "zaikyacloud",
      title: "ZaikyaCloud",
      subtitle: "Cloud Kitchen Platform",
      description: "Manage your cloud kitchen operations, accept orders, and grow your food business with our comprehensive dashboard.",
      features: ["Order Management", "Menu Customization", "Analytics Dashboard", "Real-time Notifications"],
      color: "from-blue-400 to-blue-600",
      bgColor: "bg-blue-50",
      route: "/zaikyacloud",
      icon: "👨‍🍳",
      stats: { kitchens: "2K+", revenue: "₹10Cr+", growth: "150%" }
    },
    {
      id: "zaikyadeliver",
      title: "ZaikyaDeliver",
      subtitle: "Delivery Partner Hub",
      description: "Join our delivery network, earn flexible income, and help connect food lovers with their favorite meals across the city.",
      features: ["Flexible Schedule", "Instant Payments", "Route Optimization", "Performance Tracking"],
      color: "from-green-400 to-green-600",
      bgColor: "bg-green-50",
      route: "/zaikyadeliver",
      icon: "🏍️",
      stats: { partners: "5K+", earnings: "₹25K/mo", efficiency: "95%" }
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveService((prev) => (prev + 1) % services.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleServiceClick = (serviceRoute) => {
    navigate(serviceRoute);
  };

  const handleLogin = () => navigate("/login");
  const handleSignup = () => navigate("/signup");

  return (
    <div 
      className="min-h-screen relative overflow-hidden"
      style={{
        backgroundImage: `url(${mainBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Background Overlay */}
      <div className="absolute inset-0 bg-black bg-opacity-20" />
      
      {/* Navigation Header */}
      <nav className="relative z-20 flex justify-between items-center p-6 bg-white bg-opacity-10 backdrop-blur-md">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-3xl font-bold text-white"
        >
          Zaikya<span className="text-orange-400">Fit</span>
        </motion.div>
        
        <div className="flex gap-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleLogin}
            className="px-6 py-2 text-white border border-white border-opacity-50 rounded-full hover:bg-white hover:bg-opacity-20 transition duration-300"
          >
            Login
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSignup}
            className="px-6 py-2 bg-orange-500 text-white rounded-full hover:bg-orange-600 transition duration-300"
          >
            Sign Up
          </motion.button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="relative z-10 flex items-center justify-center min-h-screen pt-20 pb-10">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Side - Hero Content */}
          <div className="text-white space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="text-6xl lg:text-7xl font-bold leading-tight">
                Food.<br />
                <span className="text-orange-400">Simplified.</span>
              </h1>
              <p className="text-xl text-gray-200 mt-6 leading-relaxed">
                Whether you're craving healthy meals, running a kitchen, or delivering happiness - 
                we've got the perfect platform for you.
              </p>
            </motion.div>

            {/* Service Stats */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="grid grid-cols-3 gap-6 pt-8"
            >
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-400">50K+</div>
                <div className="text-sm text-gray-300">Happy Users</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-400">2K+</div>
                <div className="text-sm text-gray-300">Cloud Kitchens</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-400">5K+</div>
                <div className="text-sm text-gray-300">Delivery Partners</div>
              </div>
            </motion.div>
          </div>

          {/* Right Side - Service Cards */}
          <div className="space-y-6">
            {services.map((service, index) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.2 }}
                className={`relative overflow-hidden rounded-2xl cursor-pointer transition-all duration-300 ${
                  activeService === index ? 'scale-105 shadow-2xl' : 'hover:scale-102 shadow-lg'
                }`}
                onClick={() => handleServiceClick(service.route)}
                onMouseEnter={() => setActiveService(index)}
              >
                <div className={`${service.bgColor} backdrop-blur-md bg-opacity-90 p-8 border border-white border-opacity-20`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="text-4xl">{service.icon}</div>
                      <div>
                        <h3 className="text-2xl font-bold text-gray-800">{service.title}</h3>
                        <p className="text-gray-600 text-sm">{service.subtitle}</p>
                      </div>
                    </div>
                    <motion.div
                      animate={{ rotate: activeService === index ? 90 : 0 }}
                      className="text-gray-400"
                    >
                      <ChevronRight size={24} />
                    </motion.div>
                  </div>

                  <p className="text-gray-700 mb-6 leading-relaxed">{service.description}</p>

                  {/* Features */}
                  <div className="grid grid-cols-2 gap-3 mb-6">
                    {service.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm text-gray-600">
                        <div className="w-2 h-2 bg-orange-400 rounded-full" />
                        {feature}
                      </div>
                    ))}
                  </div>

                  {/* Stats */}
                  <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                    {Object.entries(service.stats).map(([key, value]) => (
                      <div key={key} className="text-center">
                        <div className="font-bold text-gray-800">{value}</div>
                        <div className="text-xs text-gray-500 capitalize">{key}</div>
                      </div>
                    ))}
                  </div>

                  {/* Gradient Overlay */}
                  <div className={`absolute inset-0 bg-gradient-to-r ${service.color} opacity-0 hover:opacity-10 transition-opacity duration-300`} />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom CTA Section */}
      <motion.div 
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        className="relative z-10 text-center pb-12"
      >
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to transform your food experience?
          </h2>
          <p className="text-gray-200 mb-8 text-lg">
            Join thousands of users, kitchens, and delivery partners who trust Zaikya
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/signup")}
            className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-12 py-4 rounded-full text-lg font-semibold shadow-xl hover:shadow-2xl transition-all duration-300"
          >
            Get Started Today
          </motion.button>
        </div>
      </motion.div>

      {/* Floating Elements */}
      <div className="absolute top-20 left-10 text-6xl opacity-20 animate-bounce">🍕</div>
      <div className="absolute top-40 right-20 text-4xl opacity-20 animate-pulse">🚚</div>
      <div className="absolute bottom-20 left-20 text-5xl opacity-20 animate-bounce delay-300">👨‍🍳</div>
    </div>
  );
}
