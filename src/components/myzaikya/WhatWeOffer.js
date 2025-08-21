import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import zaikyafit from "../../assests/zaikyafittext.png";
import BackButton from '../BackButton';
import mainBg from "../../assests/main-bg.png";
import bgimg2 from "../../assests/bgimg2.jpg";
import offer1 from "../../assests/offer1.png";
import offer2 from "../../assests/offer2.png";
import offer3 from "../../assests/offer3.png";
import offer4 from "../../assests/offer4.png";
import offer5 from "../../assests/offer5.png";
import offer6 from "../../assests/offer6.png";
import animation from "../../assests/Animation - 1744640068591.gif";

export default function WhatWeOffer() {
  const navigate = useNavigate();

  const goToHomePage = () => {
    navigate("/");
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.3 },
    },
  };

  const imageVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: "easeOut" },
    },
  };

  const offerImages = [offer1, offer2, offer3, offer4, offer5, offer6];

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
        {/* Optional Animation Overlay - Still Here If You Want Later */}
         <div className="absolute inset-0 z-0">
          <img
            src={animation}
            alt="Pattern"
            className="w-50 h-50 object-cover opacity-70"
          />
        </div> 

        {/* Left - Image Stack */}
        <div className="relative z-10 flex items-start justify-center p-8 overflow-y-auto h-full">
          <motion.div
            className="w-full space-y-6 py-4"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {offerImages.map((src, index) => (
              <motion.div
                key={index}
                variants={imageVariants}
                className="w-full"
                whileHover={{ scale: 1.02 }}
              >
                <img
                  src={src}
                  alt={`Offer ${index + 1}`}
                  className="w-full h-auto rounded-xl shadow-lg border-4 border-white"
                />
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Right - Text Content */}
        <div className="relative z-10 flex flex-col px-16 py-10 bg-[#fef3e7] h-full overflow-y-auto">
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
              <button
                className="text-black px-4 py-2 text-xl rounded-full hover:bg-black hover:text-white transition"
                onClick={() => navigate("/login")}
              >
                Login
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex flex-col justify-center flex-1 overflow-y-auto">
            <h1 className="text-4xl md:text-5xl font-extrabold text-orange-500 mb-8">
              What We Offer
            </h1>
            <p className="text-gray-700 text-xl mb-8">
              Discover our comprehensive health and wellness features
            </p>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="bg-white p-6 rounded-xl shadow-md"
            >
              <h3 className="text-3xl font-bold text-gray-800 mb-4">
                Key Features:
              </h3>
              <ul className="space-y-3 text-2xl font-medium text-gray-700">
                <li>• Precise calorie and nutrient tracking</li>
                <li>• Customized meal plans</li>
                <li>• Thousands of healthy recipes</li>
                <li>• Detailed progress analytics</li>
                <li>• Expert nutrition guidance</li>
                <li>• Supportive community</li>
              </ul>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
