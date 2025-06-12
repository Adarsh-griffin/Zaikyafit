import React, { useState, useEffect } from 'react';
import { Link } from "react-router-dom";

import axios from 'axios';
import { motion } from 'framer-motion';
import { UserCircle } from 'lucide-react';
import { useNavigate } from "react-router-dom";

import mainBg from "../assests/main-bg.png";
import bgimg2 from "../assests/bgimg2.jpg";
import bgimg3 from "../assests/bgimg3.jpg";
import zaikyafittext from "../assests/zaikyafittext.png";


const Dashboard = () => {
  // State declarations
  const [allIngredients, setAllIngredients] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [mealType, setMealType] = useState('');
  const [recipes, setRecipes] = useState([]);
  const [currentRecipeIndex, setCurrentRecipeIndex] = useState(0);
  const [userPrefs, setUserPrefs] = useState({ allergies: [], diet: '' });
  const [calorieTarget, setCalorieTarget] = useState('');
  const [checkedSteps, setCheckedSteps] = useState([]);
  const navigate = useNavigate();

  // Function declarations
  const fetchIngredients = async (query) => {
    if (!query) {
      setAllIngredients([]);
      return;
    }
    try {
      const res = await axios.get(`http://localhost:5000/api/spoonacular/ingredients?query=${query}`);
      setAllIngredients(res.data);
    } catch (err) {
      console.error('Ingredient fetch error:', err);
    }
  };

  const toggleIngredient = (name) => {
    setSelectedIngredients((prev) =>
      prev.includes(name) ? prev.filter((ing) => ing !== name) : [...prev, name]
    );
    setSearchQuery('');
    setAllIngredients([]);
  };

  const generateRecipes = async () => {
    const calories = parseInt(calorieTarget);
    const buffer = 100;
  
    try {
      const res = await axios.post('http://localhost:5000/api/spoonacular/generate-recipes', {
        ingredients: selectedIngredients,
        mealType,
        diet: userPrefs.diet === 'non-vegetarian' ? '' : userPrefs.diet,
        allergies: userPrefs.allergies,
        minCalories: calories ? calories - buffer : undefined,
        maxCalories: calories ? calories + buffer : undefined,
      });
      
      const newRecipes = res.data.results || [];
      setRecipes(newRecipes);
      localStorage.setItem('currentRecipes', JSON.stringify(newRecipes));
      setCurrentRecipeIndex(0);
    } catch (err) {
      console.error('Spoonacular Error:', err);
    }
  };

  const refreshRecipe = () => {
    setCurrentRecipeIndex((prev) =>
      recipes.length ? (prev + 1) % recipes.length : 0
    );
  };

  const addToFavorites = () => {
    const stored = JSON.parse(localStorage.getItem('favoriteRecipes')) || [];
    const currentRecipe = recipes[currentRecipeIndex];
    const updated = [...stored, currentRecipe];
    localStorage.setItem('favoriteRecipes', JSON.stringify(updated));
    alert('Recipe added to favorites!');
  };

  useEffect(() => {
    const handleBeforeUnload = () => {
      localStorage.removeItem('currentRecipes');
    };
  
    window.addEventListener('beforeunload', handleBeforeUnload);
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  const UserPreferencesPage = () => navigate("/UserProfile");
  const handleLogout = () => navigate("/login");

  // Format recipe summary to highlight key nutritional info
  const formatSummary = (summary) => {
    const cleanSummary = summary.replace(/<[^>]+>/g, '');

    // Highlight nutrition keywords and their values
    const nutritionKeywords = ["protein", "carbs", "fats", "calories", "fiber", "sugar", "sodium", "fat", "iron", "calcium", "vitamin"];
    let highlighted = cleanSummary;

    // Highlight nutrition keywords and following word/number
    nutritionKeywords.forEach(keyword => {
      const regex = new RegExp(`(${keyword}s?)([:\\s]+)([\\d\\w\\.]+)`, 'gi');
      highlighted = highlighted.replace(
        regex,
        `<span class="font-bold text-orange-700 bg-yellow-100 px-1 rounded">$1$2$3</span>`
      );
    });

    // Highlight any remaining instances of keywords without values
    nutritionKeywords.forEach(keyword => {
      const regex = new RegExp(`\\b(${keyword}s?)\\b`, 'gi');
      highlighted = highlighted.replace(
        regex,
        `<span class="font-bold text-orange-700">$1</span>`
      );
    });

    return highlighted;
  };

  // Toggle step completion
  const toggleStepCompletion = (stepNumber) => {
    setCheckedSteps((prev) =>
      prev.includes(stepNumber)
        ? prev.filter((n) => n !== stepNumber)
        : [...prev, stepNumber]
    );
  };

  // Effects
  useEffect(() => {
    const prefs = JSON.parse(localStorage.getItem('userPrefs'));
    if (prefs) setUserPrefs(prefs);
  }, []);

  useEffect(() => {
    setCheckedSteps([]);
  }, [currentRecipeIndex]);

  // Derive current recipe
  const currentRecipe = recipes[currentRecipeIndex];

  return (
    <div
      className="min-h-screen flex flex-col items-center px-4 py-8 font-sans"
      style={{
        backgroundImage: `url(${mainBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Navigation Bar */}
      <div className="w-full max-w-7xl mx-auto mb-6">
        <div className="flex justify-between items-center py-4 px-6  rounded-xl shadow-2xl"   style={{
        backgroundImage: `url(${mainBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}>
          <Link to="/">
            <img
              src={zaikyafittext}
              alt="ZaikyaFi Text Logo"
              className="h-12 object-contain cursor-pointer"
            />
          </Link>

          <div className="flex gap-4">
            <button
              onClick={UserPreferencesPage}
              className="text-gray-700 hover:text-orange-600 transition"
              title="User Profile"
            >
              <UserCircle size={32} />
            </button>
            <button
              onClick={handleLogout}
              className="bg-[#2f2f2f] text-white px-6 py-1 text-lg rounded-full hover:bg-black transition font-medium"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <div
        className="w-full max-w-7xl mx-auto rounded-xl shadow-2xl overflow-hidden grid md:grid-cols-2 relative"
        style={{
          backgroundImage: `url(${bgimg2})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          height: "calc(100vh - 180px)" // Adjusted height to account for nav bar
        }}
      >
        {/* Left Section - Search Panel */}
        <div style={{
          backgroundImage: `url(${bgimg3})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          width: "100%",
          overflow: "auto",
          scrollbarWidth:"none",
          msOverflowStyle: "none",
        }}
          className="relative z-10 flex flex-col px-10 py-8 h-full overflow-y-auto">
          
          <div>
            {/* Search Section */}
            <div className="space-y-6 flex-1 overflow-y-auto">
              {/* Search Input */}
              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">Search Ingredients</label>
                <input
                  type="text"
                  placeholder="e.g. chicken, spinach..."
                  value={searchQuery}
                  onChange={(e) => {
                    const query = e.target.value;
                    setSearchQuery(query);
                    fetchIngredients(query);
                  }}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition text-lg"
                />
              </div>

              {/* Filters */}
              <div className="grid grid-cols-2 gap-4">
                {/* Meal Type */}
                <div>
                  <label className="block text-lg font-semibold text-gray-700 mb-2">Meal Type</label>
                  <select
                    onChange={(e) => setMealType(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl  text-lg"
                  >
                    <option value="">Any</option>
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="snack">Snack</option>
                  </select>
                </div>

                {/* Diet Preference */}
                <div>
                  <label className="block text-lg font-semibold text-gray-700 mb-2">Diet</label>
                  <select
                    value={userPrefs.diet}
                    onChange={(e) => setUserPrefs((prev) => ({ ...prev, diet: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl   text-lg"
                  >
                    <option value="">Any Diet</option>
                    <option value="vegetarian">Vegetarian</option>
                    <option value="vegan">Vegan</option>
                    <option value="non-vegetarian">Non-Vegetarian</option>
                  </select>
                </div>
              </div>

              {/* Calorie Target */}
              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">Target Calories</label>
                <input
                  type="number"
                  value={calorieTarget}
                  onChange={(e) => setCalorieTarget(e.target.value)}
                  placeholder="e.g. 500"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2  text-lg"
                />
              </div>

              {/* Ingredient Suggestions */}
              {allIngredients.length > 0 && (
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">Suggested Ingredients</h3>
                  <div className="flex flex-wrap gap-2">
                    {allIngredients.map((ingredient) => (
                      <button
                        key={ingredient.name}
                        onClick={() => toggleIngredient(ingredient.name)}
                        className={`px-4 py-2 rounded-xl text-base border transition flex items-center ${selectedIngredients.includes(ingredient.name)
                          ? 'bg-orange-100 text-orange-800 border-orange-300'
                          : 'bg-gray-100 text-gray-800 border-gray-300'
                          }`}
                      >
                        <img
                          src={`https://spoonacular.com/cdn/ingredients_100x100/${ingredient.image}`}
                          alt={ingredient.name}
                          className="w-6 h-6 mr-2 rounded-full"
                        />
                        {ingredient.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Selected Ingredients */}
              {selectedIngredients.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">Selected Ingredients</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedIngredients.map((name) => (
                      <span
                        key={name}
                        className="px-4 py-2 bg-orange-100 text-orange-800 rounded-xl text-base border border-orange-200"
                      >
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Generate Recipes Button */}
            <div className="mt-6" >
              <button
                onClick={generateRecipes}
                disabled={selectedIngredients.length === 0}
                className={`w-full py-4 rounded-xl font-semibold text-xl shadow-md transition font-serif ${selectedIngredients.length === 0
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-orange-400 to-orange-500 text-white hover:from-orange-500 hover:to-orange-600'
                  }`}
              >
                Generate Recipes
              </button>
            </div>

            {/* Recipe Image */}
            {currentRecipe && (
              <div className="mt-6 h-60 bg-gray-100 rounded-xl overflow-hidden shadow-md">
                <img
                  src={currentRecipe.image}
                  alt={currentRecipe.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>
        </div>

        {/* Right Section - Recipe Display */}
        <div className="relative z-10 bg-[#fef3e7] bg-opacity-90 h-full p-8 overflow-y-auto">
          {currentRecipe ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="h-full"
            >
              {/* Recipe Header */}
              <div className="mb-8">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-3xl font-bold text-gray-800 font-serif">{currentRecipe.title}</h2>
                    <div className="mt-4 text-lg text-gray-600">
                      <div
                        dangerouslySetInnerHTML={{
                          __html: formatSummary(currentRecipe.summary)
                        }}
                      />
                    </div>
                  </div>
                  <div className="flex space-x-3">
                    <button
                      onClick={refreshRecipe}
                      className="p-3 bg-gray-100 rounded-xl hover:bg-gray-200"
                      title="Try another recipe"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                    </button>
                    <button
                      onClick={addToFavorites}
                      className="p-3 bg-gray-100 rounded-xl hover:bg-gray-200"
                      title="Add to favorites"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

              {/* Recipe Steps */}
              {currentRecipe.analyzedInstructions?.[0]?.steps && (
                <div>
                  <h3 className="text-2xl font-semibold text-gray-800 mb-6 font-serif">Cooking Steps</h3>
                  <div className="space-y-4">
                    {currentRecipe.analyzedInstructions[0].steps.map((step) => (
                      <motion.div
                        key={step.number}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: step.number * 0.1 }}
                        className={`p-5 rounded-xl border-2 cursor-pointer transition-all ${checkedSteps.includes(step.number)
                          ? 'border-orange-300 bg-orange-50'
                          : 'border-gray-200 bg-white hover:border-orange-200'
                          }`}
                        onClick={() => toggleStepCompletion(step.number)}
                      >
                        <div className="flex items-start">
                          <div
                            className={`mt-1 mr-4 w-8 h-8 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${checkedSteps.includes(step.number)
                              ? 'bg-orange-500 text-white border-orange-600'
                              : 'border-gray-400'
                              }`}
                          >
                            {checkedSteps.includes(step.number) ? '✓' : step.number}
                          </div>
                          <p className="text-gray-700 text-lg">{step.step}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              <h3 className="mt-6 text-2xl font-medium text-gray-900 font-serif">No Recipe Generated</h3>
              <p className="mt-3 text-lg text-gray-600">
                Select ingredients and click "Generate Recipes" to get cooking suggestions.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;