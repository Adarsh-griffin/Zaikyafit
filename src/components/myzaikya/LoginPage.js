import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import zaikyafit from "../../assests/zaikyafittext.png";
import mainBg from "../../assests/main-bg.png";
import animation from "../../assests/Animation - 1744640068591.gif";
import bgimg2 from "../../assests/bgimg2.jpg";
import BackButton from '../BackButton';
import { apiRequest } from '../../utils/api';

export default function LoginPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (data.token) {
        localStorage.setItem("token", data.token);

        // Remove guest mode since user is now logged in
        localStorage.removeItem('guestMode');
        localStorage.removeItem('guestData');

        // Store pending order if any
        const pendingOrder = localStorage.getItem('pendingOrder');

        // Always start the proper flow: BMI → Allergies → Dashboard
        // Clear any existing incomplete data to ensure fresh start
        const existingBMI = localStorage.getItem('bmiData');
        const existingPreferences = localStorage.getItem('userPreferences');

        // Check if user has completed the full flow
        if (existingBMI && existingPreferences) {
          // User has completed the full setup, go to dashboard
          navigate("/dashboard");
        } else {
          // Start from BMI calculator to ensure proper flow
          navigate("/bmi-entry");
        }
      } else {
        alert("Login failed: " + data.msg);
      }
    } catch (error) {
      console.error("Login error:", error);
      alert("Something went wrong. Please try again.");
    }
  };

  const goToHomePage = () => {
    navigate("/");
  };

  const handleGetStarted = () => {
    // Initialize guest mode
    const guestData = {
      id: 'guest_' + Date.now(),
      name: 'Guest User',
      startedAt: new Date().toISOString(),
      isGuest: true
    };

    // Set guest mode flags
    localStorage.setItem('guestMode', 'true');
    localStorage.setItem('guestData', JSON.stringify(guestData));

    // Clear any existing user data to start fresh
    localStorage.removeItem('token');
    localStorage.removeItem('bmiData');
    localStorage.removeItem('userPreferences');

    // Navigate to BMI entry for guest flow
    navigate('/bmi-entry');
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{
        backgroundImage: `url(${mainBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div
        className="w-full max-w-7xl h-[750px] mx-auto rounded-xl shadow-xl overflow-hidden grid md:grid-cols-2 relative"
        style={{
          backgroundImage: `url(${bgimg2})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Animation overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src={animation}
            alt="Pattern"
            className="w-50 h-50 object-cover opacity-70"
          />
        </div>

        {/* Geometric overlay */}
        <div className="absolute inset-0 z-0">
          <div
            className="w-full h-full"
            style={{
              background:
                "linear-gradient(120deg, #fef3e7 50%, rgba(255, 255, 255, 0.3) 50%)",
              clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 100%, 0 50%)",
              opacity: 0.2,
            }}
          ></div>
        </div>

        {/* Left Floating Images */}
        <div className="relative z-10 flex items-center justify-center">
          <div className="relative w-full h-[650px]"></div>
        </div>

        {/* Right Content */}
        <div className="relative z-10 flex flex-col px-16 py-10 bg-[#fef3e7] h-full">
          {/* Back Button */}
          <div className="mb-4">
            <BackButton />
          </div>

          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <img
              src={zaikyafit}
              alt="ZaikyaFit Logo"
              onClick={goToHomePage}
              className="h-16 w-auto mr-10 cursor-pointer hover:opacity-80 transition"
            />
            <div className="flex gap-10 text-base font-bold">
              <span
                className="cursor-pointer py-3 text-lg hover:text-orange-500 transition"
                onClick={() => navigate("/signup")}
              >
                Sign Up
              </span>
              <button className="cursor-pointer py-3 text-lg hover:text-orange-500 transition">
                Login
              </button>
            </div>
          </div>

          {/* Main Heading + Input Form */}
          <div className="flex flex-col justify-center flex-1">
            <h1 className="text-4xl md:text-5xl font-bold text-orange-500 mb-8">
              Welcome Back!
            </h1>
            <p className="text-gray-700 text-xl mb-8">
              Enter your credentials to access your account.
            </p>

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex flex-col gap-2">
                <label htmlFor="email" className="text-lg font-semibold">
                  Email
                </label>
                <input
                  type="text"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  className="px-4 py-2 border border-orange-300 rounded-full"
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="password" className="text-lg font-semibold">
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className="px-4 py-2 border border-orange-300 rounded-full"
                  required
                />
              </div>

              <button
                type="submit"
                className="bg-gradient-to-r from-orange-400 to-orange-500 text-white px-10 py-3 rounded-full shadow-md hover:from-orange-500 hover:to-orange-600 transition w-fit"
              >
                Login
              </button>
            </form>

            {/* Get Started Section */}
            <div className="mt-8 p-6 bg-white bg-opacity-20 rounded-xl backdrop-blur-sm border border-orange-200">
              <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Want to try first?</h3>
                <p className="text-gray-600 mb-4 text-sm">
                  Explore recipes and features without creating an account
                </p>
                <button
                  onClick={handleGetStarted}
                  className="w-full bg-white text-orange-500 px-6 py-3 rounded-full shadow-md hover:bg-gray-50 transition font-semibold border border-orange-300"
                  data-testid="get-started-button"
                >
                  🚀 Get Started (No Signup Required)
                </button>
              </div>
            </div>

            {/* Signup Link */}
            <div className="mt-6">
              <p className="text-gray-600">
                Don't have an account?{" "}
                <span
                  onClick={() => navigate("/signup")}
                  className="text-orange-500 hover:text-orange-600 cursor-pointer font-semibold"
                >
                  Create one here
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
