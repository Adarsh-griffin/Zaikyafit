import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import zaikyafit from "../../assests/zaikyafittext.png";
import BackButton from '../BackButton';
import mainBg from "../../assests/main-bg.png";
import animation from "../../assests/Animation - 1744640068591.gif";
import bgimg2 from "../../assests/bgimg2.jpg";

export default function SignupPage() {
  const navigate = useNavigate();
      // 👇 Add this function to navigate to the home page
      const goToHomePage = () => {
        navigate("/");
      };
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch("http://localhost:5000/api/auth/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });
    const data = await res.json();
    if (data.msg === "User created successfully") {
      // Check if user was in guest mode and preserve their data
      const wasGuest = localStorage.getItem('guestMode') === 'true';
      const guestBMI = localStorage.getItem('bmiData');
      const guestPreferences = localStorage.getItem('userPreferences');
      const guestFavorites = localStorage.getItem('guestFavorites');

      // Remove guest mode flags
      localStorage.removeItem('guestMode');
      localStorage.removeItem('guestData');

      if (wasGuest && guestBMI && guestPreferences) {
        // User completed guest flow, transfer to user account
        if (guestFavorites) {
          localStorage.setItem('userFavorites', guestFavorites);
          localStorage.removeItem('guestFavorites');
        }
        // Navigate to dashboard since they completed the flow as guest
        navigate("/dashboard");
      } else {
        // Clear any incomplete data for fresh start
        localStorage.removeItem('bmiData');
        localStorage.removeItem('userPreferences');
        // Start BMI flow for new users
        navigate("/bmi-entry");
      }
    } else {
      alert("Signup failed, please try again.");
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
                onClick={() => navigate("/login")}
              >
                Login
              </span>
              <button className="cursor-pointer py-3 text-lg hover:text-orange-500 transition">
                Sign Up
              </button>
            </div>
          </div>

          {/* Main Heading + Input Form */}
          <div className="flex flex-col justify-center flex-1">
            <h1 className="text-4xl md:text-5xl font-bold text-orange-500 mb-8">
              Create an Account
            </h1>
            <p className="text-gray-700 text-xl mb-8">
              Enter your details to get started.
            </p>

            {/* Signup Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex flex-col gap-2">
                <label htmlFor="username" className="text-lg font-semibold">
                  Username
                </label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="Enter your username"
                  className="px-4 py-2 border border-orange-300 rounded-full"
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="email" className="text-lg font-semibold">
                  Email
                </label>
                <input
                  type="email"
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
                Sign Up
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
