import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Filter, 
  Heart, 
  Clock, 
  Star, 
  Zap, 
  Leaf, 
  ShoppingCart,
  X,
  MapPin,
  Info
} from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '../../utils/api';
import OrderComponent from './OrderComponent';

const PreMadeDishes = ({ isGuestMode, userData }) => {
  const [dishes, setDishes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedHealthCategory, setSelectedHealthCategory] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedDish, setSelectedDish] = useState(null);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState({
    foodCategories: [],
    healthCategories: []
  });
  const [filters, setFilters] = useState({
    isVegetarian: false,
    isVegan: false,
    isGlutenFree: false,
    isKeto: false,
    minCalories: '',
    maxCalories: '',
    minPrice: '',
    maxPrice: ''
  });

  useEffect(() => {
    fetchCategories();
    fetchDishes();
  }, []);

  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      fetchDishes();
    }, 500);

    return () => clearTimeout(delayedSearch);
  }, [searchQuery, selectedCategory, selectedHealthCategory, filters]);

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/menu/categories`);
      if (response.data.success) {
        setCategories(response.data.categories);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchDishes = async () => {
    try {
      setLoading(true);
      setError('');

      const params = {
        q: searchQuery,
        category: selectedCategory,
        healthCategory: selectedHealthCategory,
        isVegetarian: filters.isVegetarian,
        isVegan: filters.isVegan,
        isGlutenFree: filters.isGlutenFree,
        isKeto: filters.isKeto,
        minCalories: filters.minCalories,
        maxCalories: filters.maxCalories,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        limit: 20
      };

      // Remove empty params
      Object.keys(params).forEach(key => {
        if (!params[key] || params[key] === '') {
          delete params[key];
        }
      });

      const response = await axios.get(`${API_BASE_URL}/api/menu/search`, { params });
      
      if (response.data.success) {
        setDishes(response.data.items);
      }
    } catch (error) {
      console.error('Error fetching dishes:', error);
      setError('Failed to load dishes. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOrderDish = (dish) => {
    // Convert dish format to recipe format for order component
    const recipeFormat = {
      id: dish._id,
      title: dish.name,
      summary: dish.description,
      nutrition: {
        calories: dish.nutrition.calories,
        protein: `${dish.nutrition.protein}g`,
        carbohydrates: `${dish.nutrition.carbohydrates}g`,
        fat: `${dish.nutrition.fat}g`
      },
      extendedIngredients: dish.ingredients.map(ing => ({
        name: ing.name,
        amount: ing.quantity || '1 portion'
      })),
      steps: dish.cookingInstructions || ['Pre-made dish - ready to serve'],
      servings: 1,
      readyInMinutes: dish.preparationTime,
      image: dish.images?.[0]?.url || 'https://via.placeholder.com/600x400?text=Healthy+Dish'
    };

    setSelectedDish(recipeFormat);
    setShowOrderModal(true);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      isVegetarian: false,
      isVegan: false,
      isGlutenFree: false,
      isKeto: false,
      minCalories: '',
      maxCalories: '',
      minPrice: '',
      maxPrice: ''
    });
    setSelectedCategory('');
    setSelectedHealthCategory('');
  };

  const getCategoryIcon = (category) => {
    const icons = {
      healthy_bowls: '🍲',
      salads: '🥗',
      protein_dishes: '🍖',
      soups: '🍜',
      snacks: '🥨',
      beverages: '🥤',
      desserts: '🍰'
    };
    return icons[category] || '🍽️';
  };

  const getHealthCategoryColor = (healthCategory) => {
    const colors = {
      weight_loss: 'bg-green-100 text-green-800',
      muscle_gain: 'bg-blue-100 text-blue-800',
      heart_healthy: 'bg-red-100 text-red-800',
      diabetic_friendly: 'bg-purple-100 text-purple-800',
      keto: 'bg-orange-100 text-orange-800',
      low_carb: 'bg-yellow-100 text-yellow-800',
      high_protein: 'bg-indigo-100 text-indigo-800',
      balanced: 'bg-gray-100 text-gray-800'
    };
    return colors[healthCategory] || 'bg-gray-100 text-gray-800';
  };

  const formatHealthCategory = (category) => {
    return category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <div className="p-6 bg-white rounded-xl shadow-lg">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Pre-Made Healthy Dishes</h2>
        <p className="text-gray-600">Order nutritious, chef-prepared meals from local cloud kitchens</p>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search healthy dishes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          />
        </div>

        {/* Quick Filters */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center px-4 py-2 rounded-lg border transition ${
              showFilters ? 'bg-orange-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Filter size={16} className="mr-2" />
            Filters
          </button>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
          >
            <option value="">All Categories</option>
            {categories.foodCategories.map(cat => (
              <option key={cat} value={cat}>
                {getCategoryIcon(cat)} {formatHealthCategory(cat)}
              </option>
            ))}
          </select>

          {/* Health Category Filter */}
          <select
            value={selectedHealthCategory}
            onChange={(e) => setSelectedHealthCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
          >
            <option value="">All Health Goals</option>
            {categories.healthCategories.map(cat => (
              <option key={cat} value={cat}>
                {formatHealthCategory(cat)}
              </option>
            ))}
          </select>

          {/* Clear Filters */}
          {(selectedCategory || selectedHealthCategory || Object.values(filters).some(Boolean)) && (
            <button
              onClick={clearFilters}
              className="flex items-center px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition"
            >
              <X size={16} className="mr-1" />
              Clear
            </button>
          )}
        </div>

        {/* Advanced Filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-gray-50 rounded-xl p-4 space-y-4"
            >
              {/* Dietary Preferences */}
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">Dietary Preferences</h4>
                <div className="flex flex-wrap gap-3">
                  {[
                    { key: 'isVegetarian', label: 'Vegetarian', icon: '🌱' },
                    { key: 'isVegan', label: 'Vegan', icon: '🌿' },
                    { key: 'isGlutenFree', label: 'Gluten-Free', icon: '🚫' },
                    { key: 'isKeto', label: 'Keto', icon: '🥑' }
                  ].map(({ key, label, icon }) => (
                    <label key={key} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters[key]}
                        onChange={(e) => handleFilterChange(key, e.target.checked)}
                        className="rounded text-orange-500 focus:ring-orange-500"
                      />
                      <span>{icon} {label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Calorie Range */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Min Calories</label>
                  <input
                    type="number"
                    placeholder="e.g., 200"
                    value={filters.minCalories}
                    onChange={(e) => handleFilterChange('minCalories', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Max Calories</label>
                  <input
                    type="number"
                    placeholder="e.g., 800"
                    value={filters.maxCalories}
                    onChange={(e) => handleFilterChange('maxCalories', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              {/* Price Range */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Min Price (₹)</label>
                  <input
                    type="number"
                    placeholder="e.g., 100"
                    value={filters.minPrice}
                    onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Max Price (₹)</label>
                  <input
                    type="number"
                    placeholder="e.g., 500"
                    value={filters.maxPrice}
                    onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading delicious dishes...</p>
        </div>
      )}

      {/* Dishes Grid */}
      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dishes.map((dish) => (
            <motion.div
              key={dish._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-shadow duration-300"
            >
              {/* Dish Image */}
              <div className="relative h-48 bg-gray-200">
                <img
                  src={dish.images?.[0]?.url || 'https://via.placeholder.com/400x300?text=Healthy+Dish'}
                  alt={dish.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/400x300?text=Healthy+Dish';
                  }}
                />
                <div className="absolute top-3 left-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getHealthCategoryColor(dish.healthCategory)}`}>
                    {formatHealthCategory(dish.healthCategory)}
                  </span>
                </div>
                <button className="absolute top-3 right-3 p-2 bg-white rounded-full hover:bg-gray-100 transition">
                  <Heart size={16} className="text-gray-600" />
                </button>
              </div>

              {/* Dish Info */}
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-gray-800 text-lg">{dish.name}</h3>
                  <div className="flex items-center">
                    <Star className="w-4 h-4 text-yellow-400 mr-1" />
                    <span className="text-sm text-gray-600">
                      {dish.rating.average > 0 ? dish.rating.average.toFixed(1) : 'New'}
                    </span>
                  </div>
                </div>

                <p className="text-gray-600 text-sm mb-3 line-clamp-2">{dish.description}</p>

                {/* Nutrition Info */}
                <div className="grid grid-cols-3 gap-2 mb-3 text-xs">
                  <div className="text-center">
                    <div className="font-semibold text-orange-600">{dish.nutrition.calories}</div>
                    <div className="text-gray-500">Calories</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-green-600">{dish.nutrition.protein}g</div>
                    <div className="text-gray-500">Protein</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-blue-600">{dish.nutrition.carbohydrates}g</div>
                    <div className="text-gray-500">Carbs</div>
                  </div>
                </div>

                {/* Dietary Tags */}
                <div className="flex flex-wrap gap-1 mb-3">
                  {dish.dietaryInfo.isVegetarian && (
                    <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">🌱 Veg</span>
                  )}
                  {dish.dietaryInfo.isVegan && (
                    <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">🌿 Vegan</span>
                  )}
                  {dish.dietaryInfo.isGlutenFree && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">🚫 GF</span>
                  )}
                  {dish.dietaryInfo.isKeto && (
                    <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded-full">🥑 Keto</span>
                  )}
                </div>

                {/* Kitchen Info */}
                <div className="flex items-center text-sm text-gray-600 mb-3">
                  <MapPin size={14} className="mr-1" />
                  <span>{dish.cloudKitchenId?.name}</span>
                  <Clock size={14} className="ml-3 mr-1" />
                  <span>{dish.preparationTime} mins</span>
                </div>

                {/* Price and Order */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <span className="text-xl font-bold text-gray-800">₹{dish.effectivePrice || dish.price}</span>
                    {dish.discountedPrice && (
                      <span className="text-sm text-gray-500 line-through ml-2">₹{dish.price}</span>
                    )}
                  </div>
                  <button
                    onClick={() => handleOrderDish(dish)}
                    className="flex items-center px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
                  >
                    <ShoppingCart size={16} className="mr-2" />
                    Order
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* No Results */}
      {!loading && dishes.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No dishes found</h3>
          <p className="text-gray-600 mb-4">Try adjusting your search or filters</p>
          <button
            onClick={clearFilters}
            className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
          >
            Clear All Filters
          </button>
        </div>
      )}

      {/* Order Modal */}
      {showOrderModal && selectedDish && (
        <OrderComponent
          recipe={selectedDish}
          onClose={() => setShowOrderModal(false)}
          onOrderPlaced={(orderData) => {
            setShowOrderModal(false);
            // Handle successful order
          }}
        />
      )}
    </div>
  );
};

export default PreMadeDishes;
