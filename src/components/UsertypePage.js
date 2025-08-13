import React from "react";
import { useNavigate } from "react-router-dom";
import mainBg from "../assests/main-bg.png";
import bgimg2 from "../assests/bgimg2.jpg";
import bgimg3 from "../assests/bgimg3.jpg";
import img1 from "../assests/zaikyadeliver.png";
import img2 from "../assests/zaikyacloud.png";
import img3 from "../assests/myzaikya.png";
import logoHeader from "../assests/main page.png";

export default function UsertypePage() {
  const navigate = useNavigate();

  return (
    <div
      className="min-h-screen flex items-center justify-center
                 md:px-4"
      style={{
        backgroundImage: window.innerWidth >= 768 ? `url(${mainBg})` : `url(${bgimg3})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div
        className="w-full mx-auto overflow-hidden 
                   flex flex-col items-center justify-center
                   h-screen gap-8 py-8
                   md:max-w-7xl md:rounded-xl md:shadow-xl md:h-[750px] md:gap-20 md:py-0"
        style={{
          backgroundImage: window.innerWidth >= 768 ? `url(${bgimg2})` : 'none',
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Logo Header at the top */}
        <div className="w-full flex justify-center px-4">
          <img
            src={logoHeader}
            alt="ZaikyaFit Logo"
            className="w-[80%] md:w-[60%] max-w-[700px] object-contain"
          />
        </div>

        {/* Clickable images - responsive layout */}
        <div className="flex flex-col md:flex-row gap-6 md:gap-10 mt-4 md:mt-6 px-4">
          <img
            src={img1}
            alt="ZaikyaDeliver"
            onClick={() => navigate("/zaikyadeliver/login")}
            className="w-32 h-32 md:w-40 md:h-40 object-cover cursor-pointer
                       shadow-lg transition-transform duration-300 hover:scale-110
                       rounded-3xl mx-auto"
            data-testid="zaikyadeliver-selection"
          />
          <img
            src={img2}
            alt="ZaikyaCloud"
            onClick={() => navigate("/zaikyacloud/login")}
            className="w-32 h-32 md:w-40 md:h-40 object-cover cursor-pointer
                       shadow-lg transition-transform duration-300 hover:scale-110
                       rounded-3xl mx-auto"
            data-testid="zaikyacloud-selection"
          />
          <img
            src={img3}
            alt="MyZaikya"
            onClick={() => navigate("/dashboard")}
            className="w-32 h-32 md:w-40 md:h-40 object-cover cursor-pointer
                       shadow-lg transition-transform duration-300 hover:scale-110
                       rounded-3xl mx-auto"
            data-testid="myzaikya-selection"
          />
        </div>
      </div>
    </div>
  );
}
