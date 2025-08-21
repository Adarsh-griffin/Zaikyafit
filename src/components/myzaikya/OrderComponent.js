import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, DollarSign, Users, ChefHat, Utensils, MapPin, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '../../utils/api';

const OrderComponent = ({ recipe, onClose, onOrderPlaced }) => {
  const [orderType, setOrderType] = useState(''); // 'diy' or 'chef'
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const estimatedPrice = {
    diy: Math.round((recipe.nutrition?.calories || 400) / 10), // ₹40 for 400 cal recipe
    chef: Math.round((recipe.nutrition?.calories || 400) / 6)   // ₹66 for 400 cal recipe (chef premium)
  };

  const handleOrderTypeSelect = (type) => {
    setOrderType(type);
    setError('');
  };

  const handlePlaceOrder = async () => {
    if (!orderType) {
      setError('Please select how you want to get this recipe');
      return;
    }

    if (orderType === 'chef' && (!address || !phone)) {
      setError('Please provide delivery address and phone number for chef orders');
      return;
    }

    setIsPlacingOrder(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('token');
      const guestMode = localStorage.getItem('guestMode');
      
      if (guestMode === 'true' && !token) {
        // Guest user trying to place order
        setError('Please create an account to place orders');
        setIsPlacingOrder(false);
        return;
      }

      const orderData = {
        recipe: {
          id: recipe.id,
          title: recipe.title,
          ingredients: recipe.extendedIngredients,
          steps: recipe.steps,
          nutrition: recipe.nutrition,
          servings: recipe.servings,
          cookingTime: recipe.readyInMinutes || recipe.cookingTime
        },
        orderType, // 'diy' or 'chef'
        estimatedPrice: estimatedPrice[orderType],
        deliveryAddress: orderType === 'chef' ? address : null,
        phone: orderType === 'chef' ? phone : null,
        specialInstructions,
        status: orderType === 'diy' ? 'completed' : 'pending',
        createdAt: new Date().toISOString()
      };

      let response;
      
      if (orderType === 'diy') {
        // DIY order - just save to user's recipe book
        response = await axios.post('http://localhost:5000/api/orders/diy-order', orderData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSuccess('Recipe saved to your cookbook! You can start cooking anytime.');
      } else {
        // Chef order - create order request
        response = await axios.post('http://localhost:5000/api/orders/chef-order', orderData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSuccess('Order request sent to nearby cloud kitchens! You will be notified when a chef accepts.');
      }

      // Notify parent component
      if (onOrderPlaced) {
        onOrderPlaced(response.data.order || response.data);
      }

      // Auto close after 3 seconds
      setTimeout(() => {
        onClose();
      }, 3000);

    } catch (error) {
      console.error('Order placement error:', error);
      setError(error.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{recipe.title}</h2>
              <p className="text-gray-600 mt-1">Choose how you want to enjoy this recipe</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Recipe Summary */}
          <div className="bg-orange-50 rounded-xl p-4 mb-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <Clock className="mx-auto mb-1 text-orange-600" size={20} />
                <p className="text-sm text-gray-600">Cook Time</p>
                <p className="font-semibold">{recipe.readyInMinutes || recipe.cookingTime || '30'} min</p>
              </div>
              <div>
                <Users className="mx-auto mb-1 text-orange-600" size={20} />
                <p className="text-sm text-gray-600">Servings</p>
                <p className="font-semibold">{recipe.servings || 2}</p>
              </div>
              <div>
                <Utensils className="mx-auto mb-1 text-orange-600" size={20} />
                <p className="text-sm text-gray-600">Calories</p>
                <p className="font-semibold">{recipe.nutrition?.calories || 'N/A'}</p>
              </div>
              <div>
                <ChefHat className="mx-auto mb-1 text-orange-600" size={20} />
                <p className="text-sm text-gray-600">Ingredients</p>
                <p className="font-semibold">{recipe.extendedIngredients?.length || 0}</p>
              </div>
            </div>
          </div>

          {/* Order Type Selection */}
          <div className="space-y-4 mb-6">
            <h3 className="text-lg font-semibold text-gray-800">How would you like to get this recipe?</h3>
            
            {/* DIY Option */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              onClick={() => handleOrderTypeSelect('diy')}
              className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                orderType === 'diy' 
                  ? 'border-green-500 bg-green-50' 
                  : 'border-gray-200 hover:border-green-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-full ${orderType === 'diy' ? 'bg-green-500' : 'bg-gray-200'}`}>
                    <Utensils className={`${orderType === 'diy' ? 'text-white' : 'text-gray-600'}`} size={20} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800">Make It Yourself</h4>
                    <p className="text-sm text-gray-600">Get the recipe and cook at home</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center space-x-1">
                    <DollarSign size={16} className="text-green-600" />
                    <span className="font-bold text-green-600">₹{estimatedPrice.diy}</span>
                  </div>
                  <p className="text-xs text-gray-500">Ingredients cost</p>
                </div>
              </div>
            </motion.div>

            {/* Chef Option */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              onClick={() => handleOrderTypeSelect('chef')}
              className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                orderType === 'chef' 
                  ? 'border-orange-500 bg-orange-50' 
                  : 'border-gray-200 hover:border-orange-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-full ${orderType === 'chef' ? 'bg-orange-500' : 'bg-gray-200'}`}>
                    <ChefHat className={`${orderType === 'chef' ? 'text-white' : 'text-gray-600'}`} size={20} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800">Ask Chef</h4>
                    <p className="text-sm text-gray-600">Order from nearby cloud kitchen</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center space-x-1">
                    <DollarSign size={16} className="text-orange-600" />
                    <span className="font-bold text-orange-600">₹{estimatedPrice.chef}</span>
                  </div>
                  <p className="text-xs text-gray-500">Including delivery</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Chef Order Details */}
          {orderType === 'chef' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4 mb-6"
            >
              <div className="bg-blue-50 p-4 rounded-xl">
                <div className="flex items-center space-x-2 mb-2">
                  <MapPin className="text-blue-600" size={20} />
                  <h4 className="font-semibold text-blue-800">Delivery Details</h4>
                </div>
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Delivery address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <input
                    type="tel"
                    placeholder="Phone number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {/* Special Instructions */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Special Instructions (Optional)
            </label>
            <textarea
              placeholder="Any special requests or dietary modifications..."
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              rows="3"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            />
          </div>

          {/* Error/Success Messages */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
              <AlertCircle className="text-red-500" size={20} />
              <p className="text-red-700">{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-700">{success}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              onClick={handlePlaceOrder}
              disabled={!orderType || isPlacingOrder}
              className={`flex-1 px-4 py-3 rounded-xl font-semibold transition ${
                !orderType || isPlacingOrder
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : orderType === 'diy'
                  ? 'bg-green-500 text-white hover:bg-green-600'
                  : 'bg-orange-500 text-white hover:bg-orange-600'
              }`}
            >
              {isPlacingOrder ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Placing Order...
                </span>
              ) : orderType === 'diy' ? (
                'Save Recipe'
              ) : orderType === 'chef' ? (
                'Request Chef'
              ) : (
                'Select Option Above'
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default OrderComponent;
