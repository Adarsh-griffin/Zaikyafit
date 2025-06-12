import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import mainBg from "../assests/main-bg.png";
import animation from "../assests/Animation - 1744640068591.gif";
import bgimg2 from "../assests/bgimg2.jpg";
import loadingGif from "../assests/Animation - 1744815724789.gif";

const SPOONACULAR_DIETS = [
  "gluten free",
  "ketogenic",
  "vegetarian",
  "lacto-vegetarian",
  "ovo-vegetarian",
  "vegan",
  "pescetarian",
  "paleo",
  "primal",
  "low FODMAP",
  "whole30",
];

const SPOONACULAR_INTOLERANCES = [
  "dairy",
  "egg",
  "gluten",
  "grain",
  "peanut",
  "seafood",
  "sesame",
  "shellfish",
  "soy",
  "sulfite",
  "tree nut",
  "wheat",
];

const COMMON_HEALTH_CONDITIONS = [
  "diabetes",
  "hypertension",
  "heart disease",
  "celiac",
  "lactose intolerance",
  "ibs",
  "cholesterol",
  "pcos",
  "thyroid",
  "arthritis"
];

export default function ALGPG1() {
  const navigate = useNavigate();
  const [allergyInput, setAllergyInput] = useState("");
  const [selectedAllergies, setSelectedAllergies] = useState([]);
  const [dietPreference, setDietPreference] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [healthConditions, setHealthConditions] = useState("");
  const [selectedConditions, setSelectedConditions] = useState([]);
  const [noAllergies, setNoAllergies] = useState(false);
  const [noConditions, setNoConditions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showLoader, setShowLoader] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Load BMI data from localStorage
  const [bmiData, setBmiData] = useState(null);
  useEffect(() => {
    const savedBmiData = localStorage.getItem("bmiData");
    if (savedBmiData) {
      setBmiData(JSON.parse(savedBmiData));
    }
  }, []);

  const Dashboard = () => navigate("/dashboard");
  const Login = () => navigate("/login");
  const SignUp = () => navigate("/signup");
  const BmiPage = () => navigate("/bmi");

  // Allergy suggestions
  useEffect(() => {
    if (allergyInput.length > 1 && !noAllergies) {
      const filtered = SPOONACULAR_INTOLERANCES.filter((item) =>
        item.toLowerCase().includes(allergyInput.toLowerCase())
      );
      setSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
    } else {
      setShowSuggestions(false);
    }
  }, [allergyInput, noAllergies]);

  // Health condition suggestions
  useEffect(() => {
    if (healthConditions.length > 1 && !noConditions) {
      const filtered = COMMON_HEALTH_CONDITIONS.filter((item) =>
        item.toLowerCase().includes(healthConditions.toLowerCase())
      );
      setSuggestions(filtered);
    }
  }, [healthConditions, noConditions]);

  const handleAddAllergy = () => {
    if (allergyInput && !selectedAllergies.includes(allergyInput.toLowerCase()) && !noAllergies) {
      setSelectedAllergies([...selectedAllergies, allergyInput.toLowerCase()]);
      setAllergyInput("");
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    if (!selectedAllergies.includes(suggestion)) {
      setSelectedAllergies([...selectedAllergies, suggestion]);
      setAllergyInput("");
      setShowSuggestions(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleAddAllergy();
  };

  const handleRemoveAllergy = (item) => {
    setSelectedAllergies(selectedAllergies.filter((a) => a !== item));
  };

  const handleRemoveCondition = (item) => {
    setSelectedConditions(selectedConditions.filter((c) => c !== item));
  };

  const handleAddCondition = () => {
    if (healthConditions && !selectedConditions.includes(healthConditions.toLowerCase())) {
      setSelectedConditions([...selectedConditions, healthConditions.toLowerCase()]);
      setHealthConditions("");
    }
  };

  const handleNoAllergiesChange = (e) => {
    const checked = e.target.checked;
    setNoAllergies(checked);
    if (checked) {
      setSelectedAllergies([]);
      setAllergyInput("");
    }
  };

  const handleNoConditionsChange = (e) => {
    const checked = e.target.checked;
    setNoConditions(checked);
    if (checked) {
      setSelectedConditions([]);
      setHealthConditions("");
    }
  };

  const handleSubmit = async () => {
    setError("");
    setShowLoader(true);

    try {
      // Prepare the payload according to backend expectations
      const payload = {
        bmi: bmiData?.bmi || null,
        calorieSplit: bmiData?.calorieSplit || {
          breakfast: 25,  // Changed from 30 to match backend defaults
          lunch: 35,     // Changed from 40
          dinner: 30,    // Changed from 20
          snacks: 10     // Changed from 10 (no change)
        },
        category: bmiData?.category || null,
        dailyCalories: bmiData?.dailyCalories || null,

        diet: dietPreference,
        healthConditions: noConditions ? [] : selectedConditions,
        intolerances: noAllergies ? [] : selectedAllergies

      };

      // For debugging - log the payload
      console.log("Sending payload:", payload);

      // Save to localStorage for temporary use
      localStorage.setItem("userPreferences", JSON.stringify(payload));

      const token = localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json"
      };

      // Only add Authorization header if token exists
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch("http://localhost:5000/api/user/profile/create", {
        method: "POST",
        headers: headers,
        body: JSON.stringify(payload)
      });

      // Handle non-OK responses
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to save preferences");
      }

      const responseData = await response.json();
      console.log("Success:", responseData);

      setSuccess(true);
      setTimeout(() => {
        navigate("/dashboard");
      }, 1500);
    } catch (err) {
      console.error("Error:", err);
      setError(err.message || "Failed to save preferences");
    } finally {
      setShowLoader(false);
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 overflow-auto"
      style={{
        backgroundImage: `url(${mainBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div
        className="w-full max-w-7xl mx-auto rounded-xl shadow-xl overflow-hidden grid md:grid-cols-2 relative h-auto md:h-[750px]"
        style={{
          backgroundImage: `url(${bgimg2})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 z-0">
          <img
            src={animation}
            alt="Pattern"
            className="w-full h-full object-cover opacity-70"
          />
        </div>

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

        {/* Left Panel - BMI Summary */}
        <div className="relative z-10 flex flex-col items-center justify-center px-10 py-10 bg-[#fef3e7]">
          {showLoader ? (
            <img src={loadingGif} alt="Loading..." className="w-42 h-42" />
          ) : loading ? (
            <div className="text-center text-orange-600 font-bold text-xl animate-pulse">
              Saving preferences...
            </div>
          ) : error ? (
            <div className="text-red-600 text-center font-semibold bg-red-100 px-4 py-2 rounded">
              {error}
            </div>
          ) : success ? (
            <div className="w-full space-y-6 bg-white rounded-xl p-6 shadow-lg border-2 border-green-300 animate-fade-in">
              <h2 className="text-3xl font-bold text-green-500 text-center">
                Preferences Saved!
              </h2>
              <p className="text-xl text-center">
                Redirecting to dashboard...
              </p>
            </div>
          ) : bmiData ? (
            <div className="w-full space-y-6 bg-white rounded-xl p-6 shadow-lg border-2 border-orange-300">
              <h2 className="text-3xl font-bold text-orange-500 text-center">
                Your Nutrition Summary
              </h2>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="font-semibold">BMI:</span>
                  <span>{bmiData.bmi}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold">Category:</span>
                  <span>{bmiData.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold">Daily Calories:</span>
                  <span>{bmiData.dailyCalories} kcal</span>
                </div>
                {bmiData.calorieSplit && (
                  <div className="mt-4 space-y-2">
                    <h3 className="text-lg font-semibold text-orange-600">
                      Calorie Distribution
                    </h3>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="bg-orange-50 p-2 rounded">
                        Breakfast: {bmiData.calorieSplit.breakfast} kcal
                      </div>
                      <div className="bg-orange-50 p-2 rounded">
                        Lunch: {bmiData.calorieSplit.lunch} kcal
                      </div>
                      <div className="bg-orange-50 p-2 rounded">
                        Dinner: {bmiData.calorieSplit.dinner} kcal
                      </div>
                      <div className="bg-orange-50 p-2 rounded">
                        Snacks: {bmiData.calorieSplit.snacks} kcal
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <button
                onClick={BmiPage}
                className="w-full bg-gray-200 text-gray-700 px-4 py-2 rounded-full hover:bg-gray-300 transition"
              >
                Edit BMI Data
              </button>
            </div>
          ) : (
            <div className="text-center">
              <h2 className="text-2xl font-bold text-orange-500 mb-4">
                No BMI Data Found
              </h2>
              <button
                onClick={BmiPage}
                className="bg-orange-500 text-white px-6 py-2 rounded-full hover:bg-orange-600 transition"
              >
                Calculate BMI First
              </button>
            </div>
          )}
        </div>

        {/* Right Panel - Allergy Form */}
        <div className="relative z-10 flex flex-col px-8 md:px-16 py-10 bg-[#fef3e7] max-h-screen overflow-hidden">
          <div className="sticky top-0 z-20 bg-[#fef3e7] py-4">
            <div className="flex justify-between items-center mb-4">
              {/* <div className="flex gap-4 md:gap-10 text-sm md:text-base font-bold flex-wrap">
                <button
                  onClick={Login}
                  className="text-black px-4 py-2 text-base rounded-full hover:bg-black hover:text-white transition"
                >
                  Login
                </button>
                <button
                  onClick={SignUp}
                  className="bg-[#2f2f2f] text-white px-6 py-2 rounded-full hover:bg-black transition"
                >
                  Sign Up
                </button>
              </div> */}
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-orange-500">
              Your Dietary Preferences
            </h1>
          </div>

          <div className="flex-1 overflow-y-auto pt-6 pb-10" style={{ maxHeight: "75vh" }}>
            {/* Diet Selection */}
            <div className="mb-6">
              <label className="block text-lg font-semibold mb-2">Primary Diet Type</label>
              <select
                value={dietPreference}
                onChange={(e) => setDietPreference(e.target.value)}
                className="px-4 py-2 w-full border border-orange-300 rounded-full"
                required
              >
                <option value="">Select Diet Type (Required)</option>
                {SPOONACULAR_DIETS.map((diet) => (
                  <option key={diet} value={diet}>
                    {diet.charAt(0).toUpperCase() + diet.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {/* Allergies Section */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-lg font-semibold">
                  Food Intolerances & Allergies
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={noAllergies}
                    onChange={handleNoAllergiesChange}
                    className="h-4 w-4 text-orange-500"
                  />
                  <span className="text-gray-700">None</span>
                </label>
              </div>

              {!noAllergies && (
                <>
                  <div className="relative">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={allergyInput}
                        onChange={(e) => setAllergyInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="e.g., gluten, dairy"
                        className="px-4 py-2 w-full border border-orange-300 rounded-full"
                      />
                      <button
                        onClick={handleAddAllergy}
                        className="bg-orange-500 text-white px-4 py-2 rounded-full hover:bg-orange-600 transition"
                      >
                        Add
                      </button>
                    </div>
                    {showSuggestions && suggestions.length > 0 && (
                      <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                        {suggestions.map((s) => (
                          <div
                            key={s}
                            className="px-4 py-2 hover:bg-orange-50 cursor-pointer"
                            onClick={() => handleSuggestionClick(s)}
                          >
                            {s}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 mt-4">
                    {selectedAllergies.map((item) => (
                      <span
                        key={item}
                        className="bg-orange-100 text-orange-600 px-4 py-1 rounded-full border border-orange-300 flex items-center gap-2"
                      >
                        {item}
                        <button
                          onClick={() => handleRemoveAllergy(item)}
                          className="text-sm text-red-500 hover:text-red-700"
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Health Conditions Section */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-lg font-semibold">Health Conditions</label>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={noConditions}
                    onChange={handleNoConditionsChange}
                    className="h-4 w-4 text-orange-500"
                  />
                  <span className="text-gray-700">None</span>
                </label>
              </div>

              {!noConditions && (
                <>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g., diabetes, hypertension"
                      value={healthConditions}
                      onChange={(e) => setHealthConditions(e.target.value)}
                      className="px-4 py-2 w-full border border-orange-300 rounded-full"
                    />
                    <button
                      onClick={handleAddCondition}
                      className="bg-orange-500 text-white px-4 py-2 rounded-full hover:bg-orange-600 transition"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-4">
                    {selectedConditions.map((item) => (
                      <span
                        key={item}
                        className="bg-blue-100 text-blue-600 px-4 py-1 rounded-full border border-blue-300 flex items-center gap-2"
                      >
                        {item}
                        <button
                          onClick={() => handleRemoveCondition(item)}
                          className="text-sm text-red-500 hover:text-red-700"
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="sticky bottom-0 z-20 bg-[#fef3e7] pt-4 pb-6">
            <button
              onClick={handleSubmit}
              disabled={!dietPreference || loading || showLoader}
              className={`w-full px-10 py-3 rounded-full shadow-md transition ${
                dietPreference && !loading && !showLoader
                  ? "bg-gradient-to-r from-orange-400 to-orange-500 text-white hover:from-orange-500 hover:to-orange-600"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
              
            >
            {showLoader ? "Processing..." : loading ? "Saving..." : "Save Preferences"}
          </button>
        </div>
      </div>
    </div>
    </div >
  );
} 