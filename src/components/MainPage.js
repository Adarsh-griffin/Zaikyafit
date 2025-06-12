import React from "react";
import { useNavigate } from "react-router-dom";

import mainBg from "../assests/main-bg.png";
import animation from "../assests/Animation - 1744640068591.gif";
import food1 from "../assests/food1.png";
import food2 from "../assests/food2.png";
import food3 from "../assests/food3.png";
import bgimg2 from "../assests/bgimg2.jpg";

export default function MainPage() {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    navigate("/bmi-entry"); // Make sure this route exists in App.jsx
  };

  const Login = () =>{
    navigate("/login");
  };

  const SignUp = () =>{
    navigate("/signup");
  };

  const WhatWeOffer = ()=>{
    navigate("/what-we-offer");
  }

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
          <div className="relative w-full h-[650px]">
            <img
              src={food1}
              alt="Dumplings"
              className="absolute w-52 h-52 object-cover   top-56 left-24 "
            />
            <img
              src={food2}
              alt="Crepes"
              className="absolute w-48 h-48 object-cover   top-20 right-8 "
            />
            <img
              src={food3}
              alt="Smoothie"
              className="absolute w-48 h-48 object-cover   bottom-8 left-96 "
            />
          </div>
        </div>

        {/* Right Content */}
        <div className="relative z-10 flex flex-col px-16 py-10 bg-[#fef3e7] h-full">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div className="flex gap-10 text-base font-bold">
              <span 
              onClick={WhatWeOffer}
              className="cursor-pointer py-3 text-xl hover:text-orange-500 transition">
                What we offer
              </span>
              <button 
              onClick={Login}
              className="text-black px-10 py-2 text-xl rounded-full hover:bg-black hover:text-white transition">
                Login
              </button>
              <button 
              onClick={SignUp}
              className="bg-[#2f2f2f] text-white px-10 py-2 text-xl rounded-full hover:bg-black transition">
                Sign Up
              </button>
            </div>
          </div>

          {/* Main Heading + CTA */}
          <div className="flex flex-col justify-center flex-1">
            <h1 className="text-4xl md:text-5xl font-bold text-orange-500 mb-8">
              Craving something delicious and healthy?
            </h1>
            <p className="text-gray-700 text-xl mb-8">
              Let’s help you find the perfect meal match.
            </p>
            <button
              onClick={handleGetStarted}
              className="bg-gradient-to-r from-orange-400 to-orange-500 text-white px-10 py-3 rounded-full shadow-md hover:from-orange-500 hover:to-orange-600 transition w-fit"
            >
              Get Started
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
