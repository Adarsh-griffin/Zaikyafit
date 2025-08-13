import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Service-specific auth components
import ZaikyaCloudLogin from "./components/ZaikyaCloudLogin";
import ZaikyaCloudSignup from "./components/ZaikyaCloudSignup";
import ZaikyaDeliverLogin from "./components/ZaikyaDeliverLogin";
import ZaikyaDeliverSignup from "./components/ZaikyaDeliverSignup";

// Service pages
import ZaikyaCloud from "./components/ZaikyaCloud";
import ZaikyaDeliver from "./components/ZaikyaDeliver";

// Service-specific BMI calculators
import ZaikyaCloudBMI from "./components/ZaikyaCloudBMI";
import ZaikyaDeliverBMI from "./components/ZaikyaDeliverBMI";

// Service-specific profile pages
import CloudKitchenProfile from "./components/CloudKitchenProfile";
import DeliveryPartnerProfile from "./components/DeliveryPartnerProfile";

// Existing components (keep original MyZaikya functionality)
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
        {/* Main root page - keep original */}
        <Route path="/" element={<UsertypePage />} />
        
        {/* ZaikyaCloud routes */}
        <Route path="/zaikyacloud" element={<ZaikyaCloud />} />
        <Route path="/zaikyacloud/login" element={<ZaikyaCloudLogin />} />
        <Route path="/zaikyacloud/signup" element={<ZaikyaCloudSignup />} />
        <Route path="/zaikyacloud/bmi" element={<ZaikyaCloudBMI />} />
        <Route path="/zaikyacloud/profile" element={<CloudKitchenProfile />} />

        {/* ZaikyaDeliver routes */}
        <Route path="/zaikyadeliver" element={<ZaikyaDeliver />} />
        <Route path="/zaikyadeliver/login" element={<ZaikyaDeliverLogin />} />
        <Route path="/zaikyadeliver/signup" element={<ZaikyaDeliverSignup />} />
        <Route path="/zaikyadeliver/bmi" element={<ZaikyaDeliverBMI />} />
        <Route path="/zaikyadeliver/profile" element={<DeliveryPartnerProfile />} />
        
        {/* Original MyZaikya routes - keep unchanged */}
        <Route path="/MainPage" element={<MainPage />} />
        <Route path="/what-we-offer" element={<WhatWeOffer />} />
        <Route path="/bmi-entry" element={<BmiEntryPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/allergies" element={<Allergies />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/user-profile" element={<UserPreferencesPage />} />
        <Route path="/UserProfile" element={<UserPreferencesPage />} />
        <Route path="/bmiepg1" element={<BMIEPG1 />} />
        <Route path="/algpg1" element={<ALGPG1 />} />
        <Route path="/dash1" element={<DASH1 />} />
      </Routes>
    </Router>
  );
}
