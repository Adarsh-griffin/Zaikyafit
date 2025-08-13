import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { UserCircle, Calculator, ArrowRight, Activity } from 'lucide-react';
import { useNavigate } from "react-router-dom";
import BackButton from '../BackButton';
import mainBg from "../../assests/main-bg.png";
import bgimg2 from "../../assests/bgimg2.jpg";
import bgimg3 from "../../assests/bgimg3.jpg";
import zaikyafittext from "../../assests/zaikyafittext.png";

export default function ZaikyaDeliverBMI() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    height: "",
    weight: "",
    age: "",
    gender: "",
    activityLevel: ""
  });
  const [bmiResult, setBmiResult] = useState(null);
  const [calorieNeeds, setCalorieNeeds] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const calculateBMI = () => {
    const { height, weight, age, gender, activityLevel } = formData;
    
    if (!height || !weight) {
      alert("Please enter height and weight");
      return;
    }

    const heightInM = height / 100;
    const bmi = (weight / (heightInM * heightInM)).toFixed(1);
    
    let category = "";
    let recommendation = "";
    
    if (bmi < 18.5) {
      category = "Underweight";
      recommendation = "Consider increasing calorie intake with nutritious foods";
    } else if (bmi < 25) {
      category = "Normal weight";
      recommendation = "Maintain your current healthy lifestyle";
    } else if (bmi < 30) {
      category = "Overweight";
      recommendation = "Focus on balanced diet and regular exercise";
    } else {
      category = "Obese";
      recommendation = "Consult with healthcare provider for personalized plan";
    }

    setBmiResult({ bmi, category, recommendation });

    // Calculate daily calorie needs for delivery work
    if (age && gender && activityLevel) {
      let bmr;
      if (gender === "male") {
        bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
      } else {
        bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
      }

      const activityMultipliers = {
        sedentary: 1.2,
        light: 1.375,
        moderate: 1.55,
        active: 1.725,
        very_active: 1.9,
        delivery_work: 2.0 // Special category for delivery partners
      };

      const multiplier = activityMultipliers[activityLevel] || 1.55;
      const dailyCalories = Math.round(bmr * multiplier);
      
      setCalorieNeeds({
        daily: dailyCalories,
        breakfast: Math.round(dailyCalories * 0.25),
        lunch: Math.round(dailyCalories * 0.35),
        dinner: Math.round(dailyCalories * 0.30),
        snacks: Math.round(dailyCalories * 0.10)
      });
    }
  };

  const saveBMIData = () => {
    if (!bmiResult) {
      alert("Please calculate BMI first");
      return;
    }

    const bmiData = {
      ...formData,
      bmiResult,
      calorieNeeds,
      calculatedAt: new Date().toISOString()
    };

    localStorage.setItem("deliveryPartnerBMI", JSON.stringify(bmiData));
    alert("BMI data saved successfully!");
    navigate("/zaikyadeliver");
  };

  const UserPreferencesPage = () => navigate("/zaikyadeliver/profile");
  const handleLogout = () => navigate("/zaikyadeliver/login");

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

        {/* Left Panel - BMI Form */}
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
            <div>
              <label className="block text-lg font-semibold text-gray-700 mb-2">
                <Calculator className="inline mr-2" size={20} />
                BMI Calculator for Delivery Partners
              </label>
              <p className="text-sm text-gray-600 mb-4">
                Calculate your BMI and daily calorie needs for optimal delivery performance
              </p>
            </div>

            {/* Height & Weight */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Height (cm)
                </label>
                <input
                  type="number"
                  name="height"
                  value={formData.height}
                  onChange={handleChange}
                  placeholder="e.g., 175"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  name="weight"
                  value={formData.weight}
                  onChange={handleChange}
                  placeholder="e.g., 70"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
                />
              </div>
            </div>

            {/* Age & Gender */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Age
                </label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  placeholder="e.g., 25"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Gender
                </label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
            </div>

            {/* Activity Level */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Activity Level
              </label>
              <select
                name="activityLevel"
                value={formData.activityLevel}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
              >
                <option value="">Select Activity Level</option>
                <option value="sedentary">Sedentary (little/no exercise)</option>
                <option value="light">Light (1-3 days/week)</option>
                <option value="moderate">Moderate (3-5 days/week)</option>
                <option value="active">Active (6-7 days/week)</option>
                <option value="delivery_work">Delivery Work (High activity)</option>
              </select>
            </div>

            <button
              onClick={calculateBMI}
              className="w-full bg-gradient-to-r from-orange-400 to-orange-500 text-white py-3 px-4 rounded-xl font-semibold hover:from-orange-500 hover:to-orange-600 transition-all shadow-lg flex items-center justify-center gap-2"
            >
              <Calculator size={20} />
              Calculate BMI
            </button>

            {bmiResult && (
              <div className="bg-white rounded-xl p-4 shadow-lg">
                <h3 className="font-semibold text-gray-800 mb-2">Your BMI Result</h3>
                <div className="text-2xl font-bold text-orange-600 mb-1">{bmiResult.bmi}</div>
                <div className="text-sm text-gray-600 mb-2">{bmiResult.category}</div>
                <div className="text-sm text-gray-700">{bmiResult.recommendation}</div>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Results */}
        <div className="relative z-10 bg-[#fef3e7] bg-opacity-90 h-full p-8 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="h-full"
          >
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              <Activity className="inline mr-2" size={24} />
              Health & Nutrition Guide for Delivery Partners
            </h2>

            {calorieNeeds ? (
              <div className="space-y-6">
                <div className="bg-white rounded-xl p-6 shadow-lg">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Daily Calorie Needs</h3>
                  <div className="text-3xl font-bold text-green-600 mb-2">{calorieNeeds.daily} calories</div>
                  <p className="text-gray-600 text-sm mb-4">Recommended daily intake for your activity level</p>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-orange-50 p-3 rounded-lg">
                      <div className="font-semibold text-orange-800">Breakfast</div>
                      <div className="text-lg font-bold text-orange-600">{calorieNeeds.breakfast}</div>
                    </div>
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <div className="font-semibold text-blue-800">Lunch</div>
                      <div className="text-lg font-bold text-blue-600">{calorieNeeds.lunch}</div>
                    </div>
                    <div className="bg-green-50 p-3 rounded-lg">
                      <div className="font-semibold text-green-800">Dinner</div>
                      <div className="text-lg font-bold text-green-600">{calorieNeeds.dinner}</div>
                    </div>
                    <div className="bg-purple-50 p-3 rounded-lg">
                      <div className="font-semibold text-purple-800">Snacks</div>
                      <div className="text-lg font-bold text-purple-600">{calorieNeeds.snacks}</div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-lg">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Delivery Partner Tips</h3>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li>• Stay hydrated: Drink 2-3 liters of water daily</li>
                    <li>• Eat protein-rich snacks for sustained energy</li>
                    <li>• Take regular breaks to avoid fatigue</li>
                    <li>• Keep emergency snacks like nuts or energy bars</li>
                    <li>• Stretch regularly to prevent muscle strain</li>
                  </ul>
                </div>

                <button
                  onClick={saveBMIData}
                  className="w-full bg-gradient-to-r from-green-400 to-green-500 text-white py-3 px-4 rounded-xl font-semibold hover:from-green-500 hover:to-green-600 transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  Save BMI Data
                  <ArrowRight size={20} />
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <Calculator size={64} className="text-gray-300 mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">Calculate Your BMI</h3>
                <p className="text-gray-500">Enter your details to calculate BMI and get personalized calorie recommendations for optimal delivery performance.</p>
                
                <div className="mt-8 bg-white rounded-xl p-6 shadow-lg">
                  <h4 className="font-semibold text-gray-800 mb-3">Why BMI matters for delivery partners:</h4>
                  <ul className="text-left space-y-2 text-sm text-gray-700">
                    <li>• Optimal fitness for long delivery hours</li>
                    <li>• Better stamina and endurance</li>
                    <li>• Reduced risk of injury</li>
                    <li>• Improved earning potential</li>
                  </ul>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
