import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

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
        <Route path="/MainPage" element={<MainPage />} />
        <Route path="/bmi-entry" element={<BmiEntryPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/what-we-offer" element={<WhatWeOffer />} />
        <Route path="/allergies" element={<Allergies />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/UserProfile" element={<UserPreferencesPage />} />
        <Route path="/bmiepg1" element={<BMIEPG1 />} />
        <Route path="/algpg1" element={<ALGPG1 />} />
        <Route path="/dash1" element={<DASH1 />} />
        <Route path="/" element={<UsertypePage/>}/>
       


      </Routes>
    </Router>
  );
}
