import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Import all components
import LandingPage from "./components/LandingPage";
import MyZaikya from "./components/MyZaikya";
import ZaikyaCloud from "./components/ZaikyaCloud";
import ZaikyaDeliver from "./components/ZaikyaDeliver";

// Existing components
import MainPage from "./components/MainPage";
import WhatWeOffer from "./components/WhatWeOffer";
import BmiEntryPage from "./components/BmiEntryPage";
import LoginPage from "./components/LoginPage";
import SignupPage from "./components/signupPage";
import Allergies from "./components/AllergiesPage";
import Dashboard from "./components/Dashboard";
import UserPreferencesPage from "./components/UserProfile";
import BMIEPG1 from "./components/BMIEPG1";
import ALGPG1 from "./components/ALGPG1";
import DASH1 from "./components/DASH1";
import UsertypePage from "./components/UsertypePage";

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Main landing page with 3 service options */}
        <Route path="/" element={<LandingPage />} />
        
        {/* Service-specific routes */}
        <Route path="/myzaikya" element={<MyZaikya />} />
        <Route path="/zaikyacloud" element={<ZaikyaCloud />} />
        <Route path="/zaikyadeliver" element={<ZaikyaDeliver />} />
        
        {/* Authentication routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        
        {/* Legacy routes for existing functionality */}
        <Route path="/usertype" element={<UsertypePage />} />
        <Route path="/main" element={<MainPage />} />
        <Route path="/what-we-offer" element={<WhatWeOffer />} />
        <Route path="/bmi-entry" element={<BmiEntryPage />} />
        <Route path="/allergies" element={<Allergies />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/user-profile" element={<UserPreferencesPage />} />
        <Route path="/bmiepg1" element={<BMIEPG1 />} />
        <Route path="/algpg1" element={<ALGPG1 />} />
        <Route path="/dash1" element={<DASH1 />} />
        
        {/* Backward compatibility routes */}
        <Route path="/MainPage" element={<MainPage />} />
        <Route path="/UserProfile" element={<UserPreferencesPage />} />
      </Routes>
    </Router>
  );
}
