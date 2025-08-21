import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import zaikyafit from "../../assests/zaikyafittext.png";
import mainBg from "../../assests/main-bg.png";
import animation from "../../assests/Animation - 1744640068591.gif";
import bgimg2 from "../../assests/bgimg2.jpg";
import BackButton from '../BackButton';

export default function ZaikyaDeliverSignup() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    phone: "",
    vehicleType: "",
    licenseNumber: "",
    city: ""
  });

  const goToHomePage = () => {
    navigate("/");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.username,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          userType: "delivery_partner",
          deliveryPartnerData: {
            vehicleType: formData.vehicleType,
            licenseNumber: formData.licenseNumber,
            city: formData.city
          }
        }),
      });

      const data = await res.json();
      
      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("userType", "delivery_partner");
        navigate("/zaikyadeliver");
      } else {
        alert("Signup failed: " + (data.message || "Please try again."));
      }
    } catch (error) {
      console.error("Signup error:", error);
      alert("Something went wrong. Please try again.");
    }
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

        {/* Left Side - Delivery Partner Branding */}
        <div className="relative z-10 flex items-center justify-center">
          <div className="text-center p-8">
            <div className="text-6xl mb-6">🏍️</div>
            <h2 className="text-3xl font-bold text-white mb-4">Join ZaikyaDeliver</h2>
            <p className="text-white text-lg opacity-90">
              Become a delivery partner and start earning with flexible schedules
            </p>
            <div className="mt-8 space-y-2 text-white opacity-80">
              <div className="flex items-center justify-center gap-2">
                <span>💰</span>
                <span>Earn ₹25K+/month</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <span>⏰</span>
                <span>Flexible Working Hours</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <span>📱</span>
                <span>Easy-to-use App</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <span>🔥</span>
                <span>Instant Payments</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Content */}
        <div className="relative z-10 flex flex-col px-16 py-6 bg-[#fef3e7] h-full overflow-y-auto">
          {/* Back Button */}
          <div className="mb-4">
            <BackButton />
          </div>

          {/* Header */}
          <div className="flex justify-between items-center mb-4">
            <img
              src={zaikyafit}
              alt="ZaikyaFit Logo"
              onClick={goToHomePage}
              className="h-12 w-auto mr-4 cursor-pointer hover:opacity-80 transition"
            />
            <div className="flex gap-6 text-base font-bold">
              <span
                className="cursor-pointer py-2 text-sm hover:text-orange-500 transition"
                onClick={() => navigate("/zaikyadeliver/login")}
              >
                Login
              </span>
              <button className="cursor-pointer py-2 text-sm text-orange-500">
                Sign Up
              </button>
            </div>
          </div>

          {/* Main Heading + Input Form */}
          <div className="flex flex-col justify-center flex-1">
            <h1 className="text-3xl md:text-4xl font-bold text-orange-500 mb-4">
              Become a Partner
            </h1>
            <p className="text-gray-700 text-lg mb-6">
              Join our delivery team and start earning today.
            </p>

            {/* Signup Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label htmlFor="username" className="text-sm font-semibold">
                    Full Name
                  </label>
                  <input
                    type="text"
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className="px-3 py-2 border border-orange-300 rounded-full focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="phone" className="text-sm font-semibold">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    className="px-3 py-2 border border-orange-300 rounded-full focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="email" className="text-sm font-semibold">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  className="px-3 py-2 border border-orange-300 rounded-full focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label htmlFor="vehicleType" className="text-sm font-semibold">
                    Vehicle Type
                  </label>
                  <select
                    id="vehicleType"
                    name="vehicleType"
                    value={formData.vehicleType}
                    onChange={handleChange}
                    className="px-3 py-2 border border-orange-300 rounded-full focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                    required
                  >
                    <option value="">Select vehicle</option>
                    <option value="bike">Bike</option>
                    <option value="scooter">Scooter</option>
                    <option value="bicycle">Bicycle</option>
                    <option value="car">Car</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="city" className="text-sm font-semibold">
                    City
                  </label>
                  <input
                    type="text"
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="Enter your city"
                    className="px-3 py-2 border border-orange-300 rounded-full focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="licenseNumber" className="text-sm font-semibold">
                  Driving License Number
                </label>
                <input
                  type="text"
                  id="licenseNumber"
                  name="licenseNumber"
                  value={formData.licenseNumber}
                  onChange={handleChange}
                  placeholder="Enter license number"
                  className="px-3 py-2 border border-orange-300 rounded-full focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="password" className="text-sm font-semibold">
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a strong password"
                  className="px-3 py-2 border border-orange-300 rounded-full focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                  required
                />
              </div>

              <button
                type="submit"
                className="bg-gradient-to-r from-orange-400 to-orange-500 text-white px-8 py-3 rounded-full shadow-md hover:from-orange-500 hover:to-orange-600 transition w-full font-semibold"
              >
                Join as Delivery Partner
              </button>
            </form>

            <div className="mt-4 text-center">
              <p className="text-gray-600 text-sm">
                Already a delivery partner?{" "}
                <span
                  onClick={() => navigate("/zaikyadeliver/login")}
                  className="text-orange-500 hover:text-orange-600 cursor-pointer font-semibold"
                >
                  Sign in here
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
