import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, User, MapPin } from 'lucide-react';

const OrderComponent = ({ recipe, isGuestMode }) => {
  const navigate = useNavigate();
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  const handleOrderFood = () => {
    if (isGuestMode) {
      setShowLoginPrompt(true);
    } else {
      // Proceed with order for logged-in users
      console.log('Proceeding with order...');
      // Add actual order logic here
    }
  };

  const handleLogin = () => {
    // Save current recipe to localStorage for after login
    localStorage.setItem('pendingOrder', JSON.stringify(recipe));
    navigate('/login');
  };

  const handleSignup = () => {
    // Save current recipe to localStorage for after signup
    localStorage.setItem('pendingOrder', JSON.stringify(recipe));
    navigate('/signup');
  };

  return (
    <div className="mt-6">
      <button
        onClick={handleOrderFood}
        className="w-full bg-gradient-to-r from-green-400 to-green-500 text-white py-3 px-6 rounded-xl font-semibold hover:from-green-500 hover:to-green-600 transition-all shadow-lg flex items-center justify-center gap-2"
        data-testid="order-food-button"
      >
        <ShoppingCart size={20} />
        Order This Recipe
      </button>

      {/* Login Prompt Modal */}
      {showLoginPrompt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <User size={32} className="text-orange-500" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Ready to Order?</h3>
              <p className="text-gray-600">
                To place an order and get food delivered, please login or create an account.
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleLogin}
                className="w-full bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600 transition"
                data-testid="login-prompt-button"
              >
                Login to Order
              </button>
              
              <button
                onClick={handleSignup}
                className="w-full border border-orange-500 text-orange-500 py-3 rounded-lg font-semibold hover:bg-orange-50 transition"
                data-testid="signup-prompt-button"
              >
                Create Account
              </button>
              
              <button
                onClick={() => setShowLoginPrompt(false)}
                className="w-full text-gray-500 py-2 hover:text-gray-700 transition"
                data-testid="cancel-order-button"
              >
                Continue Browsing
              </button>
            </div>

            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin size={16} />
                <span>We'll deliver to your location</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderComponent;
