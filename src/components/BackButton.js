import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const BackButton = ({ customPath = null, className = "" }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleBack = () => {
    if (customPath) {
      navigate(customPath);
      return;
    }

    // Smart back navigation based on current path
    const currentPath = location.pathname;
    
    if (currentPath.startsWith("/zaikyacloud")) {
      if (currentPath === "/zaikyacloud/login" || currentPath === "/zaikyacloud/signup") {
        navigate("/");
      } else if (currentPath === "/zaikyacloud/bmi") {
        navigate("/zaikyacloud");
      } else if (currentPath === "/zaikyacloud/profile") {
        navigate("/zaikyacloud");
      } else if (currentPath === "/zaikyacloud") {
        navigate("/");
      } else {
        navigate("/");
      }
    } else if (currentPath.startsWith("/zaikyadeliver")) {
      if (currentPath === "/zaikyadeliver/login" || currentPath === "/zaikyadeliver/signup") {
        navigate("/");
      } else if (currentPath === "/zaikyadeliver/bmi") {
        navigate("/zaikyadeliver");
      } else if (currentPath === "/zaikyadeliver/profile") {
        navigate("/zaikyadeliver");
      } else if (currentPath === "/zaikyadeliver") {
        navigate("/");
      } else {
        navigate("/");
      }
    } else if (currentPath === "/MainPage") {
      navigate("/");
    } else if (currentPath === "/dashboard") {
      // Dashboard can't go back in the enforced flow
      navigate("/dashboard");
    } else if (currentPath === "/allergies") {
      navigate("/bmi-entry");
    } else if (currentPath === "/bmi-entry") {
      navigate("/login");
    } else if (currentPath === "/what-we-offer") {
      navigate("/");
    } else if (currentPath === "/login" || currentPath === "/signup") {
      // Check if user was in guest mode
      const wasGuest = localStorage.getItem('guestMode') === 'true';
      if (wasGuest && (currentPath === "/signup")) {
        // If guest is signing up, go back to dashboard
        navigate("/dashboard");
      } else {
        navigate("/");
      }
    } else if (currentPath === "/user-profile" || currentPath === "/UserProfile") {
      navigate("/dashboard");
    } else if (currentPath === "/MainPage") {
      navigate("/login");
    } else {
      // Default fallback - try browser back, or go to home
      if (window.history.length > 1) {
        navigate(-1);
      } else {
        navigate("/");
      }
    }
  };

  return (
    <button
      onClick={handleBack}
      className={`flex items-center gap-1 p-2 text-gray-700 hover:text-orange-600 transition-all duration-200 hover:scale-110 ${className}`}
      title="Go back"
    >
      <ArrowLeft size={24} />
    </button>
  );
};

export default BackButton;
