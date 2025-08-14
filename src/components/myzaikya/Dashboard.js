import React, { useState, useEffect, useRef } from 'react';
import { Link } from "react-router-dom";
import axios from 'axios';
import { motion } from 'framer-motion';
import { UserCircle, Camera, CameraOff, Loader2, Heart, ShoppingCart } from 'lucide-react';
import { useNavigate } from "react-router-dom";
import BackButton from '../BackButton';
import OrderComponent from './OrderComponent';
import mainBg from "../../assests/main-bg.png";
import bgimg2 from "../../assests/bgimg2.jpg";
import bgimg3 from "../../assests/bgimg3.jpg";
import zaikyafittext from "../../assests/zaikyafittext.png";
//import { refreshRecipe, addToFavorites, toggleStepCompletion } from '../utils/recipeFunctions';


const Dashboard = () => {
  // Guest mode state
  const [isGuestMode, setIsGuestMode] = useState(false);
  const [guestData, setGuestData] = useState({
    name: 'Guest User',
    preferences: [],
    favorites: [],
    recentRecipes: []
  });

  // State declarations
  const [allIngredients, setAllIngredients] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [mealType, setMealType] = useState('');
  const [recipes, setRecipes] = useState([]);
  const [currentRecipeIndex, setCurrentRecipeIndex] = useState(0);
  const [userData, setUserData] = useState({
    allergies: [],
    diet: '',
    calorieSplit: { breakfast: 0, lunch: 0, dinner: 0, snacks: 0 },
    dailyCalories: 0
  });
  const [calorieTarget, setCalorieTarget] = useState('');
  const [checkedSteps, setCheckedSteps] = useState([]);
  const [isAutoCalorie, setIsAutoCalorie] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isUsingGemini, setIsUsingGemini] = useState(false); // Renamed from isUsingGPT
  const [error, setError] = useState('');
  const [showCamera, setShowCamera] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [isDetectingIngredients, setIsDetectingIngredients] = useState(false);
  const [detectedIngredients, setDetectedIngredients] = useState([]);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [orderSuccessMessage, setOrderSuccessMessage] = useState('');
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // Check authentication and guest mode
  useEffect(() => {
    const token = localStorage.getItem('token');
    const guestMode = localStorage.getItem('guestMode');
    const bmiData = localStorage.getItem('bmiData');
    const userPreferences = localStorage.getItem('userPreferences');

    if (guestMode === 'true' && !token) {
      // Guest mode - check if guest has completed BMI and allergies
      setIsGuestMode(true);
      const savedGuestData = JSON.parse(localStorage.getItem('guestData')) || guestData;
      setGuestData(savedGuestData);

      // For guests, allow dashboard access if they have completed BMI and preferences
      if (!bmiData) {
        navigate('/bmi-entry');
        return;
      }
      if (!userPreferences) {
        navigate('/allergies');
        return;
      }
    } else if (!token) {
      // No token and no guest mode, redirect to login
      navigate('/login');
      return;
    } else {
      // Logged in user - enforce full flow
      if (!bmiData) {
        navigate('/bmi-entry');
        return;
      }
      if (!userPreferences) {
        navigate('/allergies');
        return;
      }
    }
  }, [navigate, guestData]);

  // Load user data from localStorage
  useEffect(() => {
    const loadUserData = () => {
      const preferences = JSON.parse(localStorage.getItem('userPreferences')) || {};
      const bmiData = JSON.parse(localStorage.getItem('bmiData')) || {};

      const newUserData = {
        allergies: preferences.intolerances || [],
        diet: preferences.diet || '',
        calorieSplit: bmiData.calorieSplit || preferences.calorieSplit || {
          breakfast: isGuestMode ? 500 : 0,
          lunch: isGuestMode ? 700 : 0,
          dinner: isGuestMode ? 600 : 0,
          snacks: isGuestMode ? 200 : 0
        },
        dailyCalories: bmiData.dailyCalories || preferences.dailyCalories || (isGuestMode ? 2000 : 2000)
      };

      setUserData(newUserData);

      if (mealType) {
        updateCalorieTarget(mealType, newUserData);
      }
    };

    loadUserData();
    window.addEventListener('storage', loadUserData);
    return () => window.removeEventListener('storage', loadUserData);
  }, [mealType, isGuestMode]);

  // Update calorie target when meal type changes
  useEffect(() => {
    if (mealType && isAutoCalorie) {
      updateCalorieTarget(mealType, userData);
    }
  }, [mealType, userData, isAutoCalorie]);

  // Calculate and set calorie target based on meal type
  const updateCalorieTarget = (type, data) => {
    let calories = 0;
    switch (type) {
      case 'breakfast':
        calories = data.calorieSplit.breakfast;
        break;
      case 'lunch':
        calories = data.calorieSplit.lunch;
        break;
      case 'dinner':
        calories = data.calorieSplit.dinner;
        break;
      case 'snack':
        calories = data.calorieSplit.snacks;
        break;
      default:
        calories = 0;
    }
    setCalorieTarget(calories);
  };

  // Toggle auto calorie calculation
  const toggleAutoCalorie = () => {
    setIsAutoCalorie(!isAutoCalorie);
    if (!isAutoCalorie && mealType) {
      updateCalorieTarget(mealType, userData);
    }
  };

  // Filter ingredients to exclude allergens
  const fetchIngredients = async (query) => {
    if (!query) {
      setAllIngredients([]);
      return;
    }
    try {
      const res = await axios.get(`http://localhost:5000/api/spoonacular/ingredients?query=${query}`);

      const safeIngredients = res.data.filter(ingredient => {
        const ingredientName = ingredient.name.toLowerCase();
        return !userData.allergies.some(allergy =>
          ingredientName.includes(allergy.toLowerCase())
        );
      });

      setAllIngredients(safeIngredients);
    } catch (err) {
      console.error('Ingredient fetch error:', err);
      setError('Failed to fetch ingredients. Please try again.');
    }
  };

  // Handle ingredient selection
  const toggleIngredient = (name) => {
    setSelectedIngredients(prev =>
      prev.includes(name) ? prev.filter(ing => ing !== name) : [...prev, name]
    );
    setSearchQuery('');
    setAllIngredients([]);
  };

  // Function to start camera
  const startCamera = async () => {
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment', // Prefer rear camera
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setShowCamera(true);
    } catch (err) {
      console.error("Camera error:", err);
      setCameraError('Could not access camera. Please check permissions.');
      setShowCamera(false);
    }
  };

  // Function to stop camera
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
    }
    setShowCamera(false);
  };

  // Function to capture image and detect ingredients
  const captureAndDetect = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    setIsDetectingIngredients(true);
    setError('');

    try {
      // Capture image from video
      const canvas = canvasRef.current;
      const video = videoRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Convert to blob with higher quality
      const blob = await new Promise(resolve => {
        canvas.toBlob(resolve, 'image/jpeg', 0.9);
      });

      if (!blob) {
        throw new Error('Failed to capture image');
      }

      // Create form data
      const formData = new FormData();
      formData.append('image', blob, 'capture.jpg');

      // Send to backend for Google Vision processing
      const response = await axios.post('http://localhost:5000/api/vision/detect-ingredients', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        timeout: 30000 // 30 second timeout for image processing
      });

      // Process detected ingredients
      if (response.data.ingredients && response.data.ingredients.length > 0) {
        const newIngredients = response.data.ingredients.filter(ing => {
          const lowerIng = ing.toLowerCase();
          return !selectedIngredients.includes(ing) &&
            !userData.allergies.some(allergy =>
              lowerIng.includes(allergy.toLowerCase())
            );
        });

        setDetectedIngredients(newIngredients);

        if (newIngredients.length === 0) {
          setError('No new ingredients detected or they were filtered due to allergies.');
        }
      } else {
        setError('No ingredients detected in the image. Try a clearer picture of ingredient labels.');
      }
    } catch (err) {
      console.error("Vision API error:", err);
      let errorMsg = 'Failed to analyze image. ';
      if (err.response?.data?.error) {
        errorMsg += err.response.data.error;
      } else if (err.message.includes('timeout')) {
        errorMsg += 'Request timed out. Please try again.';
      } else {
        errorMsg += 'Please try again.';
      }
      setError(errorMsg);
    } finally {
      setIsDetectingIngredients(false);
      stopCamera();
    }
  };

  // Add detected ingredients to selection
  const addDetectedIngredients = () => {
    setSelectedIngredients(prev => [...prev, ...detectedIngredients]);
    setDetectedIngredients([]);
  };
  const toggleStepCompletion = (stepNumber) => {
    setCheckedSteps(prev => {
      if (prev.includes(stepNumber)) {
        // If step is already checked, remove it
        return prev.filter(num => num !== stepNumber);
      } else {
        // If step isn't checked, add it
        return [...prev, stepNumber];
      }
    });
  };

  // Generate recipes with dietary restrictions
  const generateRecipes = async () => {
    if (selectedIngredients.length === 0) {
      setError('Please select at least one ingredient');
      return;
    }

    setIsLoading(true);
    setError('');
    setRecipes([]); // Clear previous recipes
    setCurrentRecipeIndex(0);

    try {
      const minCal = Math.max(1, parseInt(calorieTarget) - 100) || undefined;
      const maxCal = parseInt(calorieTarget) + 100 || undefined;

      // --- First try Spoonacular API ---
      try { // Wrap Spoonacular call in its own try/catch for clearer fallback
        const spoonacularRes = await axios.post('http://localhost:5000/api/spoonacular/generate-recipes', {
          ingredients: selectedIngredients,
          mealType,
          // Convert 'non-vegetarian' to empty string for Spoonacular if it doesn't support it
          diet: userData.diet === 'non-vegetarian' ? '' : userData.diet,
          allergies: userData.allergies,
          minCalories: minCal,
          maxCalories: maxCal,
        }, {
          timeout: 10000 // Add a timeout for Spoonacular as well
        });

        if (spoonacularRes.data.results?.length > 0) {
          setRecipes(spoonacularRes.data.results);
          setCurrentRecipeIndex(0);
          setIsUsingGemini(false); // Ensure this is false if Spoonacular succeeds
          return; // Exit if Spoonacular finds recipes
        }
      } catch (spoonacularErr) {
        console.warn('Spoonacular API failed or returned no results, falling back to Gemini:', spoonacularErr);
        // Don't set error here, as we're falling back
      }


      // --- Fallback to Gemini if Spoonacular fails or has no results ---
      setIsUsingGemini(true); // Indicate we are now using Gemini

      const geminiPromptData = { // Renamed from gptPrompt
        ingredients: selectedIngredients,
        mealType: mealType || 'any',
        diet: userData.diet || 'none',
        cuisine: "indian",
        allergies: userData.allergies.length > 0 ? userData.allergies : 'none',
        calorieTarget: calorieTarget ||
          (mealType && userData.calorieSplit[mealType] ? `${userData.calorieSplit[mealType]} calories for ${mealType}` : 'balanced')
      };

      const geminiRes = await axios.post('http://localhost:5000/api/gemini/generate-recipe', geminiPromptData, { // Changed endpoint
        timeout: 20000 // Increased timeout for generative model, as it can take longer
      });

      if (geminiRes.data?.recipe) {
        const formattedRecipe = {
          id: Date.now(),
          title: geminiRes.data.recipe.title,
          summary: geminiRes.data.recipe.summary,
          // analyzedInstructions: [{
          //   steps: geminiRes.data.recipe.instructions?.map((step, index) => ({
          //     number: index + 1,
          //     step: step
          //   })) || []
          // }],

          extendedIngredients:geminiRes.data.recipe.extendedIngredients || [],
          steps: geminiRes.data.recipe.steps || [],
          // Use Gemini's image if provided, otherwise fallback to placeholder
          image: geminiRes.data.recipe.image || "https://via.placeholder.com/600x400?text=Recipe+Image",
          nutrition: geminiRes.data.recipe.nutrition || {},
          servings: geminiRes.data.recipe.servings || 2,
          readyInMinutes: parseInt(geminiRes.data.recipe.cookingTime) || 30 // Ensure this is a number
        };

        setRecipes([formattedRecipe]);
        setCurrentRecipeIndex(0);
      } else {
        setError('No recipes found matching your criteria. Try different ingredients or relax constraints.');
      }
    } catch (err) {
      console.error('Recipe generation error:', err);
      let errorMessage = 'Failed to generate recipes. ';

      if (err.response) {
        errorMessage += `Server error: ${err.response.status}`;
        if (err.response.data?.error) {
          errorMessage += ` - ${err.response.data.error}`;
        } else if (err.response.data?.details) { // Check for `details` from custom errors
          errorMessage += ` - ${JSON.stringify(err.response.data.details)}`;
        }
      } else if (err.request) {
        errorMessage += 'No response from server. Is your backend running?';
      } else if (err.code === 'ECONNABORTED') {
        errorMessage += 'Request timed out. Please try again.';
      } else {
        errorMessage += err.message;
      }

      setError(errorMessage);
    } finally {
      setIsLoading(false);
      setIsUsingGemini(false); // Reset this flag after completion
    }
  };

  // Clean up camera on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Format recipe summary with highlighted nutrition info
  const formatSummary = (summary) => {
    const cleanSummary = summary.replace(/<[^>]+>/g, '');
    const nutritionKeywords = ["protein", "carbs", "fats", "calories", "fiber", "sugar", "sodium"];

    let highlighted = cleanSummary;
    nutritionKeywords.forEach(keyword => {
      const regex = new RegExp(`(${keyword}s?)([:\\s]+)([\\d\\w\\.]+)`, 'gi');
      highlighted = highlighted.replace(
        regex,
        `<span class="font-bold text-orange-700 bg-yellow-100 px-1 rounded">$1$2$3</span>`
      );
    });

    return highlighted;
  };

  const refreshRecipe = async () => {
    try {
      // Reset the current recipe state
      setRecipes([]);
      setCurrentRecipeIndex(0);
      setCheckedSteps([]);
      setIsLoading(true);

      // Regenerate recipes with the same ingredients
      await generateRecipes();

    } catch (error) {
      setError('Failed to refresh recipe. Please try again.');
      console.error('Error refreshing recipe:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(()=>{
    console.log("STEPS",recipes?.[0]?.steps)
  },[recipes])

  // Guest login prompt function
  const promptLoginForAdvancedFeatures = (action) => {
    if (isGuestMode) {
      const shouldLogin = window.confirm(`To ${action}, please create an account. Would you like to sign up now?`);
      if (shouldLogin) {
        // Save current state for after login
        const currentState = {
          selectedIngredients,
          recipes,
          userData
        };
        localStorage.setItem('guestStateBeforeLogin', JSON.stringify(currentState));
        navigate('/signup');
      }
      return false;
    }
    return true;
  };

  // Add to favorites
  const addToFavorites = (recipe) => {
    if (isGuestMode) {
      const guestFavorites = JSON.parse(localStorage.getItem('guestFavorites')) || [];
      const updatedFavorites = [...guestFavorites, recipe];
      localStorage.setItem('guestFavorites', JSON.stringify(updatedFavorites));

      // Update guest data
      const updatedGuestData = {
        ...guestData,
        favorites: updatedFavorites
      };
      setGuestData(updatedGuestData);
      localStorage.setItem('guestData', JSON.stringify(updatedGuestData));
    } else {
      const existingFavorites = JSON.parse(localStorage.getItem('userFavorites')) || [];
      const updatedFavorites = [...existingFavorites, recipe];
      localStorage.setItem('userFavorites', JSON.stringify(updatedFavorites));
    }
  };

  // Order placement functions
  const handleOrderClick = () => {
    if (recipes.length === 0 || !recipes[currentRecipeIndex]) {
      setError('Please generate a recipe first');
      return;
    }
    setShowOrderModal(true);
  };

  const handleOrderPlaced = (orderData) => {
    setOrderSuccessMessage(`Order placed successfully! Order ID: ${orderData.id || orderData._id}`);
    setShowOrderModal(false);

    // Clear success message after 5 seconds
    setTimeout(() => {
      setOrderSuccessMessage('');
    }, 5000);
  };

  // Navigation functions
  const UserPreferencesPage = () => {
    if (isGuestMode) {
      promptLoginForAdvancedFeatures('access your profile');
    } else {
      navigate("/user-profile");
    }
  };

  const handleLogout = () => {
    if (isGuestMode) {
      // For guests, clear guest data and return to login
      localStorage.removeItem('guestMode');
      localStorage.removeItem('guestData');
      localStorage.removeItem('guestFavorites');
      navigate("/login");
    } else {
      localStorage.removeItem('token');
      localStorage.removeItem('bmiData');
      localStorage.removeItem('userPreferences');
      localStorage.removeItem('userFavorites');
      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-8 font-sans"
      style={{ backgroundImage: `url(${mainBg})`, backgroundSize: "cover" }}
      data-testid="myzaikya-dashboard">

      {/* Back Button */}
      <div className="w-full max-w-7xl mx-auto mb-4">
        <BackButton />
      </div>

      {/* Navigation Bar */}
      <div className="w-full max-w-7xl mx-auto mb-6">
        <div className="flex justify-between items-center py-4 px-6 rounded-xl shadow-2xl"
          style={{ backgroundImage: `url(${mainBg})`, backgroundSize: "cover" }}>

          <Link to="/" data-testid="myzaikya-logo">
            <img
              src={zaikyafittext}
              alt="ZaikyaFi Text Logo"
              className="h-12 object-contain cursor-pointer"
              data-testid="logo-image"
            />
          </Link>

          <div className="flex gap-4">
            <button
              onClick={UserPreferencesPage}
              className="text-gray-700 hover:text-orange-600 transition"
              title="User Profile"
              data-testid="profile-button"
            >
              <UserCircle size={32} />
            </button>
            <button
              onClick={handleLogout}
              className="bg-[#2f2f2f] text-white px-6 py-1 text-lg rounded-full hover:bg-black transition font-medium"
              data-testid="logout-button"
            >
              {isGuestMode ? 'End Session' : 'Logout'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="w-full max-w-7xl mx-auto rounded-xl shadow-2xl overflow-hidden grid md:grid-cols-2 relative"
        style={{ backgroundImage: `url(${bgimg2})`, height: "calc(100vh - 180px)" }}>

        {/* Left Panel - Search */}
        <div style={{
          backgroundImage: `url(${bgimg3})`,
          overflowY: 'hidden'
        }} className="relative z-10 flex flex-col px-10 py-8 h-full">

          <div className="space-y-6 overflow-y-auto pr-2" style={{
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            '&::-webkit-scrollbar': {
              display: 'none'
            }
          }}>
            {/* Search Input */}
            <div>
              <label className="block text-lg font-semibold text-gray-700 mb-2">Search Ingredients</label>
              {isGuestMode && (
                <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl" data-testid="guest-notice">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-blue-600 text-lg">🎆</span>
                    <h4 className="text-blue-800 font-semibold">Guest Mode Active</h4>
                  </div>
                  <p className="text-blue-700 text-sm mb-3">
                    You're exploring MyZaikya! Your BMI and allergy data is saved locally for recipe generation.
                  </p>
                  <button
                    onClick={() => navigate('/signup')}
                    className="w-full bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-600 transition"
                  >
                    Create Account to Save Data Permanently
                  </button>
                </div>
              )}

              <div className="relative flex items-center">
                {/* Camera Button */}
                <button
                  onClick={showCamera ? stopCamera : startCamera}
                  className={`absolute left-3 p-2 rounded-full ${showCamera ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'
                    } hover:bg-gray-200 transition`}
                  title={showCamera ? 'Close camera' : 'Open camera'}
                  disabled={isDetectingIngredients}
                >
                  {isDetectingIngredients ? (
                    <Loader2 className="animate-spin h-5 w-5" />
                  ) : showCamera ? (
                    <CameraOff size={20} />
                  ) : (
                    <Camera size={20} />
                  )}
                </button>

                <input
                  type="text"
                  placeholder="e.g. chicken, spinach..."
                  value={searchQuery}
                  onChange={(e) => {
                    const query = e.target.value;
                    setSearchQuery(query);
                    fetchIngredients(query);
                  }}
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition text-lg"
                  data-testid="ingredient-search-input"
                />
              </div>
            </div>

            {/* Camera Preview Modal */}
            {showCamera && (
              <div className="fixed inset-0 bg-black bg-opacity-75 flex flex-col items-center justify-center z-50 p-4">
                <div className="relative w-full max-w-md">
                  <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                    <canvas ref={canvasRef} className="hidden" />
                  </div>

                  <div className="flex justify-center mt-4 space-x-4">
                    <button
                      onClick={captureAndDetect}
                      disabled={isDetectingIngredients}
                      className={`px-6 py-2 rounded-lg transition flex items-center ${isDetectingIngredients
                        ? 'bg-gray-500 text-white cursor-not-allowed'
                        : 'bg-green-500 text-white hover:bg-green-600'
                        }`}
                    >
                      {isDetectingIngredients ? (
                        <>
                          <Loader2 className="animate-spin mr-2 h-4 w-4" />
                          Detecting...
                        </>
                      ) : (
                        'Capture & Detect'
                      )}
                    </button>
                    <button
                      onClick={stopCamera}
                      className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
                    >
                      Cancel
                    </button>
                  </div>

                  {cameraError && (
                    <div className="mt-4 text-red-500 text-center">
                      {cameraError}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Detected Ingredients Modal */}
            {detectedIngredients.length > 0 && (
              <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-xl p-6 max-w-md w-full">
                  <h3 className="text-xl font-bold mb-4">Detected Ingredients</h3>
                  <div className="space-y-2 mb-6 max-h-60 overflow-y-auto">
                    {detectedIngredients.map((ing, index) => (
                      <div key={index} className="flex items-center p-2 bg-gray-50 rounded-lg">
                        <span className="flex-grow">{ing}</span>
                        <button
                          onClick={() => setDetectedIngredients(prev => prev.filter(i => i !== ing))}
                          className="text-red-500 hover:text-red-700"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end space-x-3">
                    <button
                      onClick={() => setDetectedIngredients([])}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={addDetectedIngredients}
                      className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
                    >
                      Add to Selection
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Meal Type Selection */}
            <div>
              <label className="block text-lg font-semibold text-gray-700 mb-2">Meal Type</label>
              <select
                value={mealType}
                onChange={(e) => setMealType(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl text-lg"
              >
                <option value="">Any Meal</option>
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
                <option value="snack">Snack</option>
              </select>
            </div>

            {/* Calorie Target with Auto Toggle */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-lg font-semibold text-gray-700">Target Calories</label>
                <div className="flex items-center">
                  <span className="mr-2 text-sm">Auto</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAutoCalorie}
                      onChange={toggleAutoCalorie}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                  </label>
                </div>
              </div>
              <input
                type="number"
                value={calorieTarget}
                onChange={(e) => {
                  setCalorieTarget(e.target.value);
                  setIsAutoCalorie(false);
                }}
                disabled={isAutoCalorie}
                className={`w-full px-4 py-3 border rounded-xl shadow-sm text-lg ${isAutoCalorie ? 'bg-gray-100' : 'bg-white'
                  }`}
              />
              {userData?.dailyCalories && (
                <p className="text-sm text-gray-500 mt-1">
                  {Math.round((calorieTarget / userData.dailyCalories) * 100)}% of daily {userData.dailyCalories} kcal
                </p>
              )}
            </div>

            {/* Diet Selection */}
            <div>
              <label className="block text-lg font-semibold text-gray-700 mb-2">Diet</label>
              <select
                value={userData?.diet || ''}
                onChange={(e) => setUserData({ ...userData, diet: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl text-lg"
              >
                <option value="">Any Diet</option>
                <option value="vegetarian">Vegetarian</option>
                <option value="vegan">Vegan</option>
                <option value="non-vegetarian">Non-Vegetarian</option>
              </select>
              {userData?.diet && (
                <p className="text-sm text-gray-500 mt-1">
                  Using: {userData.diet.charAt(0).toUpperCase() + userData.diet.slice(1)}
                </p>
              )}
            </div>

            {/* Allergies Warning */}
            {userData?.allergies?.length > 0 && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4">
                <p className="text-red-700">
                  <strong>Allergies Filtered:</strong> {userData.allergies.join(', ')}
                </p>
              </div>
            )}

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
                      {ingredient?.image && (
                        <img
                          src={`https://spoonacular.com/cdn/ingredients_100x100/${ingredient.image}`}
                          alt={ingredient.name}
                          className="w-6 h-6 mr-2 rounded-full"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      )}
                      {ingredient.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Selected Ingredients */}
            {selectedIngredients.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-700 mb-2">Selected Ingredients ({selectedIngredients.length})</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedIngredients.map((name) => (
                    <span
                      key={name}
                      className="px-4 py-2 bg-orange-100 text-orange-800 rounded-xl text-base border border-orange-200 flex items-center"
                    >
                      {name}
                      <button
                        onClick={() => toggleIngredient(name)}
                        className="ml-2 text-orange-500 hover:text-orange-700"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Error Message */}
      {error && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg">
          <p className="font-semibold">Error</p>
          <p>{error}</p>
          <button
            onClick={() => setError('')}
            className="mt-2 text-sm text-red-600 hover:text-red-800"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Order Success Message */}
      {orderSuccessMessage && (
        <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded-lg">
          <p className="font-semibold">Order Placed!</p>
          <p>{orderSuccessMessage}</p>
          <button
            onClick={() => setOrderSuccessMessage('')}
            className="mt-2 text-sm text-green-600 hover:text-green-800"
          >
            Dismiss
          </button>
        </div>
      )}

            {/* Generate Recipes Button */}
            <button
              onClick={generateRecipes}
              disabled={selectedIngredients.length === 0 || isLoading}
              className={`w-full py-4 rounded-xl font-semibold text-xl shadow-md transition ${selectedIngredients.length === 0 || isLoading
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-orange-400 to-orange-500 text-white hover:from-orange-500 hover:to-orange-600'
                }`}
              data-testid="generate-recipes-button"
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {isUsingGemini ? 'Generating with AI...' : 'Generating recipes...'}
                </span>
              ) : (
                'Generate Recipes'
              )}
            </button>

            {isUsingGemini && (
              <div className="mt-2 text-sm text-blue-600">
                Using AI to generate a custom recipe based on your requirements...
              </div>
            )}

            {/* Current Recipe Image */}
            {recipes[currentRecipeIndex]?.recipe?.image && (
              <div className="mt-6 h-60 bg-gray-100 rounded-xl overflow-hidden shadow-md">
                <img
                  src={recipes[currentRecipeIndex].image || 'https://via.placeholder.com/600x400?text=Recipe+Image'}
                  alt={recipes[currentRecipeIndex].title || 'Recipe image'}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/600x400?text=Recipe+Image';
                  }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Recipe Display */}
        <div className="relative z-10 bg-[#fef3e7] bg-opacity-90 h-full p-8 overflow-y-auto">
          {recipes.length > 0 && recipes[currentRecipeIndex] ? (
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
                    <h2 className="text-3xl font-bold text-gray-800 font-serif">{recipes[currentRecipeIndex].title}</h2>
                    <div className="mt-4 text-lg text-gray-600">
                      {recipes[currentRecipeIndex].summary}
                    </div>

                    {/* Nutrition Information */}
                    <div className="mt-4 p-4 bg-white rounded-lg shadow-sm">
                      <h4 className="font-semibold mb-2">Nutrition Information</h4>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="text-center">
                          <p className="text-sm text-gray-500">Calories</p>
                          <p className="font-medium">
                            {recipes[currentRecipeIndex].nutrition?.calories || 'N/A'}
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-gray-500">Protein</p>
                          <p className="font-medium">
                            {recipes[currentRecipeIndex].nutrition?.protein || 'N/A'}
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-gray-500">Carbs</p>
                          <p className="font-medium">
                            {recipes[currentRecipeIndex].nutrition?.carbohydrates || 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-3">
                    <button
                      onClick={handleOrderClick}
                      className="p-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition"
                      title="Place order"
                      data-testid="place-order-button"
                    >
                      <ShoppingCart size={20} />
                    </button>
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
                      onClick={() => addToFavorites(recipes[currentRecipeIndex])}
                      className="p-3 bg-gray-100 rounded-xl hover:bg-gray-200"
                      title="Add to favorites"
                      data-testid="add-to-favorites-button"
                    >
                      <Heart size={20} className="text-gray-600" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Ingredients Section */}
              <div className="mb-8">
                <h3 className="text-2xl font-semibold text-gray-800 mb-4 font-serif">Ingredients</h3>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {recipes[currentRecipeIndex].extendedIngredients?.map((ingredient, index) => (
                    <li key={index} className="flex items-start">
                      <span className="mr-2">•</span>
                      <span>
                        <span className="font-medium">{ingredient.amount}</span> {ingredient.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Recipe Steps */}
              {/* {recipes[currentRecipeIndex].analyzedInstructions?.[0]?.steps && ( */}
              {recipes[currentRecipeIndex].steps && recipes[currentRecipeIndex].steps.length > 0 && (
                <div>

                  <h3 className="text-2xl font-semibold text-gray-800 mb-6 font-serif">Cooking Steps</h3>
                  <div className="space-y-4">
                    {/* {recipes[currentRecipeIndex].analyzedInstructions[0].steps.map((step) => (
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
                    ))} */}
                    {recipes[currentRecipeIndex].steps?.map((stepString, index) => ( // 'stepString' is the actual string, 'index' is for numbering
                  
                      <motion.div
                        key={index} // Using index as key is common, or you could hash stepString
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: (index + 1) * 0.1 }} // Use index + 1 for delay
                        className={`p-5 rounded-xl border-2 cursor-pointer transition-all ${checkedSteps.includes(index + 1) // Check with index + 1
                          ? 'border-orange-300 bg-orange-50'
                          : 'border-gray-200 bg-white hover:border-orange-200'
                          }`}
                        onClick={() => toggleStepCompletion(index + 1)} // Toggle with index + 1
                      >
                        <div className="flex items-start">
                          <div
                            className={`mt-1 mr-4 w-8 h-8 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${checkedSteps.includes(index + 1) // Display index + 1
                              ? 'bg-orange-500 text-white border-orange-600'
                              : 'border-gray-400'
                              }`}
                          >
                            {/* {checkedSteps.includes(index + 1) ? '✓' : index + 1} Display index + 1 */}
                          </div>
                          <p className="text-gray-700 text-lg">{stepString}</p> {/* Direct use of stepString */}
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
              <div className="mt-6 text-gray-500">
                <p className="mb-2">Tip: Try using the camera to scan ingredient labels!</p>
                <button
                  onClick={startCamera}
                  className="flex items-center justify-center gap-2 px-4 py-2 bg-orange-100 text-orange-700 rounded-lg hover:bg-orange-200"
                  data-testid="scan-ingredients-button"
                >
                  <Camera size={18} />
                  Scan Ingredients
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Order Modal */}
      {showOrderModal && recipes[currentRecipeIndex] && (
        <OrderComponent
          recipe={recipes[currentRecipeIndex]}
          onClose={() => setShowOrderModal(false)}
          onOrderPlaced={handleOrderPlaced}
        />
      )}
    </div>
  );
};

export default Dashboard;
