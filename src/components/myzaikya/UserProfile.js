import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import bgimg3 from "../../assests/bgimg3.jpg";
import mainBg from "../../assests/main-bg.png";
import BackButton from '../BackButton';

export default function UserProfile() {
  const navigate = useNavigate();
  const [userData, setUserData] = useState({
    name: 'Guest',
    email: '',
    bmi: 'Not set',
    category: 'Not set',
    dailyCalories: 'Not set',
    diet: 'Not set',
    intolerances: [],
    healthConditions: [],
    calorieSplit: null
  });

  // Load all data from localStorage
  useEffect(() => {
    const loadData = () => {
      try {
        // Get all data from localStorage
        const preferences = JSON.parse(localStorage.getItem('userPreferences')) || {};
        const bmiData = JSON.parse(localStorage.getItem('bmiData')) || {};
        const guestName = localStorage.getItem('guestName') || 'Guest';
        const guestEmail = localStorage.getItem('guestEmail') || '';

        setUserData({
          name: guestName,
          email: guestEmail,
          bmi: bmiData.bmi || preferences.bmi || 'Not set',
          category: bmiData.category || preferences.category || 'Not set',
          dailyCalories: bmiData.dailyCalories || preferences.dailyCalories || 'Not set',
          diet: preferences.diet || 'Not set',
          intolerances: preferences.intolerances || [],
          healthConditions: preferences.healthConditions || [],
          calorieSplit: bmiData.calorieSplit || preferences.calorieSplit || null
        });
      } catch (error) {
        console.error('Error loading localStorage data:', error);
      }
    };

    // Load data initially
    loadData();

    // Set up listener for storage changes
    const handleStorageChange = () => {
      loadData();
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const editPreferences = () => navigate('/allergies');
  const editBMI = () => navigate('/bmi-entry');
  const goToDashboard = () => navigate('/dashboard');

  return (
    <div className="min-h-screen flex relative" style={{
      backgroundImage: `url(${mainBg})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
    }}>
      {/* Decorative Gradient Shape */}
      <div className="absolute right-0 bottom-0 w-[300px] h-[300px] bg-gradient-to-tr from-pink-500 via-orange-400 to-yellow-300 rounded-full opacity-30 blur-3xl pointer-events-none z-0"></div>

      {/* Sidebar */}
      <aside className="w-64 shadow-lg p-6 z-10" style={{
        backgroundImage: `url(${bgimg3})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}>
        <div className="text-3xl font-sans text-gray-800 mb-14">My Profile</div>
        <div className="space-y-5">
          <button
            onClick={editPreferences}
            className="w-full flex items-center justify-center py-3 rounded-xl bg-gradient-to-r from-pink-400 to-orange-300 text-white font-semibold text-base shadow-md hover:scale-105 transition-transform"
          >
            Edit Preferences
          </button>
          <button
            onClick={editBMI}
            className="w-full flex items-center justify-center py-3 rounded-xl bg-gradient-to-r from-purple-400 to-pink-300 text-white font-semibold text-base shadow-md hover:scale-105 transition-transform"
          >
            Edit BMI Info
          </button>
          <button
            onClick={goToDashboard}
            className="w-full flex items-center justify-center py-3 rounded-xl bg-gradient-to-r from-green-300 to-emerald-400 text-white font-semibold text-base shadow-md hover:scale-105 transition-transform"
          >
            Go to Dashboard
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-10 z-10 overflow-auto">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Back Button */}
          <div className="mb-6">
            <BackButton />
          </div>
          {/* Profile Card */}
          <div className="bg-white rounded-2xl shadow-lg p-8 flex items-center gap-6">
            <img
              src="https://thumbs.dreamstime.com/b/guest-avatar-vector-illustration-default-male-profile-icon-image-profile-guest-avatar-vector-illustration-default-male-profile-182095612.jpg"
              alt="Profile"
              className="w-24 h-24 rounded-xl object-cover"
            />
            <div>
              <h2 className="text-3xl font-serif text-gray-800">{userData.name}</h2>
              <p className="text-lg text-gray-500">{userData.email}</p>
            </div>
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-base">
            {/* BMI Info */}
            <div className="bg-gradient-to-br from-purple-50 to-white rounded-xl shadow-xl p-6">
              <h3 className="text-2xl font-extrabold text-purple-700 mb-4">Body Metrics</h3>
              <ul className="space-y-3 text-md text-gray-700 font-medium">
                <li><strong>BMI:</strong> {userData.bmi}</li>
                <li><strong>Category:</strong> {userData.category}</li>
                <li><strong>Daily Calories:</strong> {userData.dailyCalories} kcal</li>
              </ul>
            </div>

            {/* Diet */}
            <div className="bg-gradient-to-br from-pink-50 to-white rounded-xl shadow-xl p-6">
              <h3 className="text-2xl font-extrabold text-pink-700 mb-4">Diet Type</h3>
              <p className="text-md text-gray-700 font-medium">
                {userData.diet === 'Not set' ? 'Not set' : 
                 userData.diet.charAt(0).toUpperCase() + userData.diet.slice(1)}
              </p>
            </div>

            {/* Allergies */}
            <div className="bg-gradient-to-br from-red-50 to-white rounded-xl shadow-xl p-6 col-span-full">
              <h3 className="text-2xl font-extrabold text-red-700 mb-4">Allergies</h3>
              {userData.intolerances.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {userData.intolerances.map((item) => (
                    <span key={item} className="bg-red-200 text-red-800 px-4 py-2 text-sm font-semibold rounded-full">
                      {item}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-md text-gray-500">No allergies listed.</p>
              )}
            </div>

            {/* Health Conditions */}
            <div className="bg-gradient-to-br from-purple-50 to-white rounded-xl shadow-xl p-6 col-span-full">
              <h3 className="text-2xl font-extrabold text-purple-700 mb-4">Health Conditions</h3>
              {userData.healthConditions.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {userData.healthConditions.map((item) => (
                    <span key={item} className="bg-purple-200 text-purple-800 px-4 py-2 text-sm font-semibold rounded-full">
                      {item}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-md text-gray-500">No conditions listed.</p>
              )}
            </div>

            {/* Calorie Split */}
            <div className="bg-gradient-to-br from-orange-50 to-white rounded-xl shadow-xl p-6 col-span-full">
              <h3 className="text-2xl font-extrabold text-orange-700 mb-6">Calorie Split</h3>
              {userData.calorieSplit ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {Object.entries(userData.calorieSplit).map(([meal, cal]) => (
                    <div
                      key={meal}
                      className="rounded-xl bg-gradient-to-tr from-yellow-100 to-pink-100 text-center py-5 shadow-md"
                    >
                      <p className="capitalize text-md font-semibold text-gray-700">{meal}</p>
                      <p className="text-xl font-bold text-gray-900">{cal} kcal</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-md text-gray-500">No data available.</p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
