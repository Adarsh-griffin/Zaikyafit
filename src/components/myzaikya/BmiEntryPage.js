import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import BackButton from '../BackButton';
import mainBg from "../../assests/main-bg.png";
import animation from "../../assests/Animation - 1744640068591.gif";
import bgimg2 from "../../assests/bgimg2.jpg";
import loadingGif from "../../assests/Animation - 1744815724789.gif";

export default function BmiEntryPage() {
  const navigate = useNavigate();
  const [isGuestMode, setIsGuestMode] = useState(false);
 
  

  const [formData, setFormData] = useState({
    age: "",
    gender: "",
    height: "",
    weight: "",
    activity: "",
  });

  const [bmiData, setBmiData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showLoader, setShowLoader] = useState(false);
  const [error, setError] = useState("");

  // Check if user is in guest mode
  useEffect(() => {
    const guestMode = localStorage.getItem('guestMode');
    setIsGuestMode(guestMode === 'true');
  }, []);

  const WhatWeOffer = () => navigate("/what-we-offer");
  const Login = () => navigate("/login");
  const SignUp = () => navigate("/signup");
  const AllergyPage = () => {
    navigate("/allergies");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case "Underweight":
        return "text-blue-600 bg-blue-100 border-blue-300 animate-pulse";
      case "Healthy":
        return "text-green-700 bg-green-100 border-green-300 animate-pulse";
      case "Overweight":
        return "text-yellow-700 bg-yellow-100 border-yellow-300 animate-pulse";
      case "Obese":
        return "text-red-700 bg-red-100 border-red-300 animate-pulse";
      default:
        return "text-gray-700 bg-gray-100 border-gray-300";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBmiData(null);
    setShowLoader(true);
  
    setTimeout(async () => {
      setShowLoader(false);
      setLoading(true);
  
      try {
        const res = await fetch("http://localhost:5000/api/bmi/calculate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
  
        const data = await res.json();
        if (res.ok) {
          setBmiData(data);
          localStorage.setItem("bmiData", JSON.stringify(data)); // ✅ Save to localStorage
        } else {
          throw new Error(data.error || "Failed to fetch BMI data.");
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }, 4000);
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

        {/* Left Result Panel */}
        <div className="relative z-10 flex flex-col items-center justify-center px-10 py-10 bg-[#fef3e7]">
          {showLoader ? (
            <img src={loadingGif} alt="Loading..." className="w-42 h-42" />
          ) : loading ? (
            <div className="text-center text-orange-600 font-bold text-xl animate-pulse">
              Calculating...
            </div>
          ) : error ? (
            <div className="text-red-600 text-center font-semibold bg-red-100 px-4 py-2 rounded">
              {error}
            </div>
          ) : bmiData ? (
            <div className="w-full space-y-6 bg-white rounded-xl p-6 shadow-lg border-2 border-orange-300 animate-fade-in">
              <h2 className="text-3xl font-bold text-orange-500 text-center">
                Your BMI Results
              </h2>
              <p className="text-2xl font-serif text-black">
                <span className="mr-2">BMI:</span> {bmiData.bmi}
              </p>
              <p
                className={`text-lg font-semibold px-4 py-2 rounded-full w-fit border ${getCategoryColor(
                  bmiData.category
                )}`}
              >
                {bmiData.category}
              </p>
              <p className="text-3xl font-serif text-black">
                <span className="mr-2">Calories Needed:</span>{" "}
                {bmiData.dailyCalories} kcal
              </p>
              {bmiData.calorieSplit && (
                <div className="mt-4 space-y-2">
                  <h3 className="text-xl font-semibold text-orange-600 text-center">Calorie Distribution</h3>
                  <div className="grid grid-cols-2 gap-3 text-sm font-medium text-gray-800">
                    <div className="bg-orange-100 p-3 rounded-xl shadow text-center">
                      🍳 Breakfast: {bmiData.calorieSplit.breakfast} kcal
                    </div>
                    <div className="bg-orange-100 p-3 rounded-xl shadow text-center">
                      🍛 Lunch: {bmiData.calorieSplit.lunch} kcal
                    </div>
                    <div className="bg-orange-100 p-3 rounded-xl shadow text-center">
                      🍽 Dinner: {bmiData.calorieSplit.dinner} kcal
                    </div>
                    <div className="bg-orange-100 p-3 rounded-xl shadow text-center">
                      🍪 Snacks: {bmiData.calorieSplit.snacks} kcal
                    </div>
                  </div>
                </div>
              )}
              <div className="flex gap-2 flex-wrap justify-center mt-4">
                {["Underweight", "Healthy", "Overweight", "Obese"].map((cat) => (
                  <span
                    key={cat}
                    className={`text-sm px-3 py-1 rounded-full font-semibold border ${getCategoryColor(
                      cat === bmiData.category ? cat : ""
                    )}`}
                  >
                    {cat}
                  </span>
                ))}
              </div>
              <button
                onClick={AllergyPage}
                className="bg-gradient-to-r from-orange-400 to-orange-500 text-white px-6 py-3 rounded-full shadow-md hover:from-orange-500 hover:to-orange-600 transition"
              >
                Next: Set Preferences
              </button>
            </div>
          ) : (
            <div className="text-gray-500 italic text-center">
              Fill in your details and calculate BMI to see results.
            </div>
          )}
        </div>

        {/* Right Form Panel */}
        <div className="relative z-10 flex flex-col px-8 md:px-16 py-10 bg-[#fef3e7] max-h-screen overflow-hidden">
          {/* Sticky Top Bar */}
          <div className="sticky top-0 z-20 bg-[#fef3e7] py-4">
            <div className="mb-4">
              <BackButton />
            </div>
            <div className="flex justify-between items-center mb-8">
              <div className="flex gap-4 md:gap-10 text-sm md:text-base font-bold flex-wrap">
                <span
                  onClick={WhatWeOffer}
                  className="cursor-pointer py-2 text-lg hover:text-orange-500 transition"
                >
                  What we offer
                </span>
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
              </div>
            </div>
            <h1 className="text-3xl md:text-5xl font-bold text-orange-500">
              Enter Your Details to Calculate BMI
            </h1>
            {isGuestMode && (
              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-blue-600">🎆</span>
                  <span className="text-blue-800 font-semibold">Guest Mode</span>
                </div>
                <p className="text-blue-700 text-sm">
                  Your BMI data will be saved locally and used for personalized recipe generation.
                </p>
              </div>
            )}
          </div>

          {/* Scrollable Form */}
          <div className="flex-1 overflow-y-auto" style={{ maxHeight: "75vh" }}>
            <form onSubmit={handleSubmit} className="space-y-6 pt-6 pb-10">
              {[{
                id: "age",
                label: "Age",
                type: "number",
                placeholder: "Enter your age",
              },
              {
                id: "gender",
                label: "Gender",
                type: "select",
                options: ["Male", "Female", "Other"],
              },
              {
                id: "height",
                label: "Height (in cm)",
                type: "number",
                placeholder: "Enter height in cm",
              },
              {
                id: "weight",
                label: "Weight (in kg)",
                type: "number",
                placeholder: "Enter weight in kg",
              },
              {
                id: "activity",
                label: "Type of Exercise",
                type: "select",
                options: [
                  { value: "normal", label: "Normal day-to-day" },
                  { value: "walking", label: "Walking/Jogging" },
                  { value: "athlete", label: "Athlete (Heavy Exercise)" },
                ],
              }].map((field) => (
                <div className="flex flex-col gap-2" key={field.id}>
                  <label htmlFor={field.id} className="text-lg font-semibold">
                    {field.label}
                  </label>
                  {field.type === "select" ? (
                    <select
                      name={field.id}
                      id={field.id}
                      value={formData[field.id]}
                      onChange={handleChange}
                      className="px-4 py-2 border border-orange-300 rounded-full"
                      required
                    >
                      <option value="">Select {field.label}</option>
                      {field.options.map((opt) =>
                        typeof opt === "string" ? (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ) : (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        )
                      )}
                    </select>
                  ) : (
                    <input
                      type={field.type}
                      id={field.id}
                      name={field.id}
                      value={formData[field.id]}
                      onChange={handleChange}
                      placeholder={field.placeholder}
                      className="px-4 py-2 border border-orange-300 rounded-full"
                      required
                    />
                  )}
                </div>
              ))}
            </form>
          </div>

          {/* Sticky Submit Button */}
          <div className="sticky bottom-0 bg-[#fef3e7] pt-4 pb-6 z-20">
            <button
              type="submit"
              onClick={handleSubmit}
              disabled={loading || showLoader}
              className="w-full bg-gradient-to-r from-orange-400 to-orange-500 text-white px-10 py-3 rounded-full shadow-md hover:from-orange-500 hover:to-orange-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {showLoader ? "Loading..." : loading ? "Calculating..." : "Calculate BMI"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
