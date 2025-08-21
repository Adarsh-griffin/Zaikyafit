import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import zaikyafit from "../../assests/zaikyafittext.png";
import mainBg from "../../assests/main-bg.png";
import animation from "../../assests/Animation - 1744640068591.gif";
import bgimg2 from "../../assests/bgimg2.jpg";
import BackButton from '../BackButton';

export default function ZaikyaDeliverLogin() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Temporary login data for testing
    const tempUsers = {
      "rider@test.com": { password: "123456", name: "Raj Kumar", vehicle: "Bike" },
      "deliver@test.com": { password: "123456", name: "Arjun Singh", vehicle: "Scooter" }
    };

    if (tempUsers[formData.email] && tempUsers[formData.email].password === formData.password) {
      // Mock successful login
      const userData = {
        token: "mock-token-" + Date.now(),
        user: {
          id: "user123",
          email: formData.email,
          name: tempUsers[formData.email].name,
          userType: "delivery_partner",
          vehicle: tempUsers[formData.email].vehicle
        }
      };

      localStorage.setItem("token", userData.token);
      localStorage.setItem("userType", "delivery_partner");
      localStorage.setItem("user", JSON.stringify(userData.user));
      navigate("/zaikyadeliver");
    } else {
      alert("Invalid credentials. Try:\nEmail: rider@test.com or deliver@test.com\nPassword: 123456");
    }
  };

  const goToHomePage = () => {
    navigate("/");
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
            <h2 className="text-3xl font-bold text-white mb-4">ZaikyaDeliver</h2>
            <p className="text-white text-lg opacity-90">
              Join our delivery network, earn flexible income, and help connect food lovers with their favorite meals
            </p>
            <div className="mt-8 space-y-2 text-white opacity-80">
              <div className="flex items-center justify-center gap-2">
                <span>✓</span>
                <span>Flexible Schedule</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <span>✓</span>
                <span>Instant Payments</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <span>✓</span>
                <span>Route Optimization</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <span>✓</span>
                <span>Performance Tracking</span>
              </div>
            </div>
          </div>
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
                onClick={() => navigate("/zaikyadeliver/signup")}
              >
                Sign Up
              </span>
              <button className="cursor-pointer py-3 text-lg text-orange-500">
                Login
              </button>
            </div>
          </div>

          {/* Main Heading + Input Form */}
          <div className="flex flex-col justify-center flex-1">
            <h1 className="text-4xl md:text-5xl font-bold text-orange-500 mb-4">
              Ready to Deliver?
            </h1>
            <p className="text-gray-700 text-xl mb-8">
              Sign in to start earning and delivering happiness to customers.
            </p>

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex flex-col gap-2">
                <label htmlFor="email" className="text-lg font-semibold">
                  Partner Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your delivery partner email"
                  className="px-4 py-2 border border-orange-300 rounded-full focus:ring-2 focus:ring-orange-500 focus:border-transparent"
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
                  className="px-4 py-2 border border-orange-300 rounded-full focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>

              <button
                type="submit"
                className="bg-gradient-to-r from-orange-400 to-orange-500 text-white px-10 py-3 rounded-full shadow-md hover:from-orange-500 hover:to-orange-600 transition w-fit"
              >
                Start Delivering
              </button>
            </form>

            <div className="mt-6">
              <p className="text-gray-600">
                Want to become a delivery partner?{" "}
                <span
                  onClick={() => navigate("/zaikyadeliver/signup")}
                  className="text-orange-500 hover:text-orange-600 cursor-pointer font-semibold"
                >
                  Join our team
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
