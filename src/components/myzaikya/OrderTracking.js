import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Clock, 
  CheckCircle, 
  Truck, 
  ChefHat, 
  MapPin, 
  Phone,
  Star,
  Package,
  User,
  AlertCircle
} from 'lucide-react';
import axios from 'axios';
import io from 'socket.io-client';

const OrderTracking = ({ orderId, onClose }) => {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    // Initialize socket connection
    const token = localStorage.getItem('token');
    if (token) {
      const newSocket = io('http://localhost:5000', {
        auth: { token }
      });
      
      setSocket(newSocket);
      
      // Listen for order status updates
      newSocket.on('order-status-update', (data) => {
        if (data.orderId === orderId) {
          setOrder(prev => ({
            ...prev,
            status: data.status,
            estimatedDeliveryTime: data.estimatedDeliveryTime
          }));
        }
      });

      // Listen for delivery partner assignment
      newSocket.on('delivery-assigned', (data) => {
        if (data.orderId === orderId) {
          setOrder(prev => ({
            ...prev,
            deliveryPartner: data.deliveryPartner,
            estimatedDeliveryTime: data.estimatedDeliveryTime
          }));
        }
      });

      // Listen for delivery location updates
      newSocket.on('delivery-location-update', (data) => {
        if (data.orderId === orderId) {
          setOrder(prev => ({
            ...prev,
            deliveryLocation: data.currentLocation,
            estimatedDeliveryTime: data.estimatedDeliveryTime
          }));
        }
      });

      // Listen for order delivery completion
      newSocket.on('order-delivered', (data) => {
        if (data.orderId === orderId) {
          setOrder(prev => ({
            ...prev,
            status: 'delivered',
            deliveredAt: data.deliveredAt
          }));
        }
      });

      return () => newSocket.close();
    }
  }, [orderId]);

  useEffect(() => {
    fetchOrderDetails();
  }, [orderId]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/orders/my-orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const orderDetails = response.data.orders.find(o => o._id === orderId);
      if (orderDetails) {
        setOrder(orderDetails);
      } else {
        setError('Order not found');
      }
    } catch (error) {
      console.error('Error fetching order details:', error);
      setError('Failed to fetch order details');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status, isActive = false) => {
    const iconClass = `w-6 h-6 ${isActive ? 'text-orange-600' : 'text-gray-400'}`;
    
    switch (status) {
      case 'pending':
        return <Clock className={iconClass} />;
      case 'accepted':
        return <CheckCircle className={iconClass} />;
      case 'preparing':
        return <ChefHat className={iconClass} />;
      case 'ready':
        return <Package className={iconClass} />;
      case 'picked_up':
        return <Truck className={iconClass} />;
      case 'delivered':
        return <CheckCircle className={iconClass} />;
      default:
        return <Clock className={iconClass} />;
    }
  };

  const getStatusSteps = () => [
    { key: 'pending', label: 'Order Placed', time: order?.createdAt },
    { key: 'accepted', label: 'Confirmed by Kitchen', time: order?.acceptedAt },
    { key: 'preparing', label: 'Preparing Your Food', time: order?.preparedAt },
    { key: 'ready', label: 'Ready for Pickup', time: order?.readyAt },
    { key: 'picked_up', label: 'Out for Delivery', time: order?.pickedUpAt },
    { key: 'delivered', label: 'Delivered', time: order?.deliveredAt }
  ];

  const getCurrentStepIndex = () => {
    const steps = getStatusSteps();
    return steps.findIndex(step => step.key === order?.status);
  };

  const formatTime = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading order details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Error</h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentStepIndex = getCurrentStepIndex();
  const statusSteps = getStatusSteps();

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
              <h2 className="text-2xl font-bold text-gray-800">Track Your Order</h2>
              <p className="text-gray-600 mt-1">Order #{order._id.slice(-6).toUpperCase()}</p>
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
          {/* Order Summary */}
          <div className="bg-orange-50 rounded-xl p-4 mb-6">
            <h3 className="font-semibold text-gray-800 mb-2">{order.recipe.title}</h3>
            <div className="flex justify-between items-center text-sm text-gray-600">
              <span>₹{order.finalPrice || order.estimatedPrice}</span>
              <span>{order.recipe.servings} servings</span>
              <span>{formatDate(order.createdAt)}</span>
            </div>
          </div>

          {/* Estimated Delivery Time */}
          {order.estimatedDeliveryTime && order.status !== 'delivered' && (
            <div className="bg-green-50 rounded-xl p-4 mb-6 text-center">
              <Clock className="w-6 h-6 text-green-600 mx-auto mb-2" />
              <p className="text-green-800 font-semibold">
                Estimated Delivery: {formatTime(order.estimatedDeliveryTime)}
              </p>
            </div>
          )}

          {/* Order Status Timeline */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Order Progress</h3>
            <div className="space-y-4">
              {statusSteps.map((step, index) => {
                const isCompleted = index <= currentStepIndex;
                const isActive = index === currentStepIndex;
                
                return (
                  <div key={step.key} className="flex items-center">
                    <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                      isCompleted 
                        ? 'bg-orange-500 border-orange-500 text-white' 
                        : 'border-gray-300 text-gray-400'
                    }`}>
                      {getStatusIcon(step.key, isCompleted)}
                    </div>
                    <div className="ml-4 flex-grow">
                      <div className="flex justify-between items-center">
                        <p className={`font-medium ${isCompleted ? 'text-gray-900' : 'text-gray-500'}`}>
                          {step.label}
                        </p>
                        {step.time && (
                          <span className="text-sm text-gray-500">
                            {formatTime(step.time)}
                          </span>
                        )}
                      </div>
                      {isActive && (
                        <p className="text-sm text-orange-600 mt-1">In progress...</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Kitchen Details */}
          {order.cloudKitchenId && (
            <div className="bg-gray-50 rounded-xl p-4 mb-6">
              <h4 className="font-semibold text-gray-800 mb-2">Kitchen Details</h4>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{order.cloudKitchenId.name}</p>
                  <p className="text-sm text-gray-600">{order.cloudKitchenId.address?.city}</p>
                </div>
                {order.cloudKitchenId.contactInfo?.phone && (
                  <a
                    href={`tel:${order.cloudKitchenId.contactInfo.phone}`}
                    className="flex items-center px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
                  >
                    <Phone size={16} className="mr-2" />
                    Call
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Delivery Partner Details */}
          {order.deliveryPartnerId && (
            <div className="bg-gray-50 rounded-xl p-4 mb-6">
              <h4 className="font-semibold text-gray-800 mb-2">Delivery Partner</h4>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <div className="ml-3">
                    <p className="font-medium">{order.deliveryPartner?.name || 'Delivery Partner'}</p>
                    <div className="flex items-center">
                      <Star className="w-4 h-4 text-yellow-400 mr-1" />
                      <span className="text-sm text-gray-600">4.8</span>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button className="flex items-center px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition">
                    <Phone size={16} className="mr-2" />
                    Call
                  </button>
                  <button className="flex items-center px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition">
                    <MapPin size={16} className="mr-2" />
                    Track
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Delivery Address */}
          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <h4 className="font-semibold text-gray-800 mb-2">Delivery Address</h4>
            <div className="flex items-start">
              <MapPin className="w-5 h-5 text-gray-500 mr-2 mt-0.5" />
              <p className="text-gray-700">{order.deliveryAddress}</p>
            </div>
          </div>

          {/* Special Instructions */}
          {order.specialInstructions && (
            <div className="bg-yellow-50 rounded-xl p-4 mb-6">
              <h4 className="font-semibold text-gray-800 mb-2">Special Instructions</h4>
              <p className="text-gray-700 text-sm">{order.specialInstructions}</p>
            </div>
          )}

          {/* Order Complete */}
          {order.status === 'delivered' && (
            <div className="bg-green-50 rounded-xl p-4 mb-6 text-center">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
              <h3 className="text-lg font-semibold text-green-800 mb-2">Order Delivered!</h3>
              <p className="text-green-700 text-sm mb-4">
                Delivered on {formatDate(order.deliveredAt)}
              </p>
              <button className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition">
                Rate Your Experience
              </button>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-between">
            <button
              onClick={onClose}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition"
            >
              Close
            </button>
            
            {order.status !== 'delivered' && order.status !== 'cancelled' && (
              <button className="px-6 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition">
                Cancel Order
              </button>
            )}
            
            <button
              onClick={fetchOrderDetails}
              className="px-6 py-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition"
            >
              Refresh
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default OrderTracking;
