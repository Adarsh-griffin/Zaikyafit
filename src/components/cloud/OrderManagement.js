import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  Phone, 
  MapPin, 
  ChefHat, 
  DollarSign,
  AlertCircle,
  RefreshCw,
  User,
  Utensils
} from 'lucide-react';
import axios from 'axios';
import io from 'socket.io-client';

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('pending');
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
      
      // Listen for new order requests
      newSocket.on('new-order-request', (orderData) => {
        setOrders(prev => [orderData, ...prev]);
        // Show notification
        new Notification('New Order Request!', {
          body: `New order for ${orderData.recipe.title}`,
          icon: '/favicon.ico'
        });
      });

      // Listen for order cancellations
      newSocket.on('order-cancelled', (data) => {
        setOrders(prev => prev.filter(order => order.orderId !== data.orderId));
      });

      return () => newSocket.close();
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [filter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/orders/kitchen-orders?status=${filter}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setOrders(response.data.orders);
      setError('');
    } catch (error) {
      console.error('Error fetching orders:', error);
      setError('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const acceptOrder = async (orderId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/orders/${orderId}/accept`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Remove from pending orders and refresh
      setOrders(prev => prev.filter(order => order._id !== orderId));
      
      // Show success message
      alert('Order accepted successfully!');
    } catch (error) {
      console.error('Error accepting order:', error);
      alert('Failed to accept order');
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/orders/${orderId}/update-status`, 
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      // Update order in state
      setOrders(prev => prev.map(order => 
        order._id === orderId 
          ? { ...order, status: newStatus }
          : order
      ));
      
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Failed to update order status');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      accepted: 'bg-blue-100 text-blue-800',
      preparing: 'bg-orange-100 text-orange-800',
      ready: 'bg-green-100 text-green-800',
      picked_up: 'bg-purple-100 text-purple-800',
      delivered: 'bg-gray-100 text-gray-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getNextStatuses = (currentStatus) => {
    const statusFlow = {
      'pending': [],
      'accepted': ['preparing'],
      'preparing': ['ready'],
      'ready': ['picked_up'],
      'picked_up': ['delivered'],
      'delivered': [],
      'cancelled': []
    };
    return statusFlow[currentStatus] || [];
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <RefreshCw className="animate-spin h-8 w-8 text-orange-500" />
        <span className="ml-2 text-lg">Loading orders...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Management</h1>
          <p className="text-gray-600">Manage your kitchen orders and requests</p>
        </div>

        {/* Filter Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {[
                { key: 'pending', label: 'New Requests', count: orders.filter(o => o.status === 'pending').length },
                { key: 'accepted', label: 'Accepted', count: orders.filter(o => o.status === 'accepted').length },
                { key: 'preparing', label: 'Preparing', count: orders.filter(o => o.status === 'preparing').length },
                { key: 'ready', label: 'Ready', count: orders.filter(o => o.status === 'ready').length },
                { key: 'delivered', label: 'Completed', count: orders.filter(o => o.status === 'delivered').length }
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setFilter(tab.key)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    filter === tab.key
                      ? 'border-orange-500 text-orange-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                  {tab.count > 0 && (
                    <span className={`ml-2 py-1 px-2 rounded-full text-xs ${
                      filter === tab.key ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center">
            <AlertCircle className="text-red-500 mr-2" size={20} />
            <span className="text-red-700">{error}</span>
            <button 
              onClick={fetchOrders}
              className="ml-auto text-red-600 hover:text-red-800"
            >
              Retry
            </button>
          </div>
        )}

        {/* Orders List */}
        <div className="space-y-6">
          {orders.length === 0 ? (
            <div className="text-center py-12">
              <ChefHat className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No orders</h3>
              <p className="mt-1 text-sm text-gray-500">
                {filter === 'pending' 
                  ? 'No new order requests at the moment.'
                  : `No orders in ${filter} status.`
                }
              </p>
            </div>
          ) : (
            orders.map((order) => (
              <motion.div
                key={order._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow-md p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="bg-orange-100 p-2 rounded-lg">
                      <Utensils className="h-6 w-6 text-orange-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {order.recipe.title}
                      </h3>
                      <p className="text-sm text-gray-500">
                        Order #{order._id.slice(-6).toUpperCase()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                    <span className="text-sm text-gray-500">
                      <Clock size={16} className="inline mr-1" />
                      {formatTime(order.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                  {/* Recipe Details */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Recipe Details</h4>
                    <div className="space-y-1 text-sm text-gray-600">
                      <p><strong>Servings:</strong> {order.recipe.servings}</p>
                      <p><strong>Cook Time:</strong> {order.recipe.cookingTime}</p>
                      <p><strong>Ingredients:</strong> {order.recipe.ingredients?.length || 0} items</p>
                      {order.recipe.nutrition?.calories && (
                        <p><strong>Calories:</strong> {order.recipe.nutrition.calories}</p>
                      )}
                    </div>
                  </div>

                  {/* Customer Details */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Customer Details</h4>
                    <div className="space-y-2 text-sm text-gray-600">
                      {order.userId && (
                        <div className="flex items-center">
                          <User size={16} className="mr-2" />
                          <span>{order.userId.name || 'Customer'}</span>
                        </div>
                      )}
                      <div className="flex items-center">
                        <Phone size={16} className="mr-2" />
                        <span>{order.phone}</span>
                      </div>
                      <div className="flex items-start">
                        <MapPin size={16} className="mr-2 mt-1 flex-shrink-0" />
                        <span className="break-words">{order.deliveryAddress}</span>
                      </div>
                    </div>
                  </div>

                  {/* Order Info */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Order Info</h4>
                    <div className="space-y-1 text-sm text-gray-600">
                      <div className="flex items-center">
                        <DollarSign size={16} className="mr-1" />
                        <span><strong>Price:</strong> ₹{order.estimatedPrice}</span>
                      </div>
                      {order.specialInstructions && (
                        <div>
                          <strong>Special Instructions:</strong>
                          <p className="mt-1 text-xs text-gray-500 italic">
                            {order.specialInstructions}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Ingredients List */}
                {order.recipe.ingredients && order.recipe.ingredients.length > 0 && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <h5 className="font-medium text-gray-900 mb-2">Required Ingredients:</h5>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm text-gray-600">
                      {order.recipe.ingredients.map((ingredient, index) => (
                        <div key={index} className="flex justify-between">
                          <span>{ingredient.name}</span>
                          <span className="text-gray-500">{ingredient.amount}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="mt-6 flex items-center justify-between">
                  <div className="flex space-x-3">
                    {order.status === 'pending' && (
                      <>
                        <button
                          onClick={() => acceptOrder(order._id)}
                          className="flex items-center px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
                        >
                          <CheckCircle size={18} className="mr-2" />
                          Accept Order
                        </button>
                        <button className="flex items-center px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition">
                          <XCircle size={18} className="mr-2" />
                          Decline
                        </button>
                      </>
                    )}
                    
                    {getNextStatuses(order.status).map((status) => (
                      <button
                        key={status}
                        onClick={() => updateOrderStatus(order._id, status)}
                        className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
                      >
                        Mark as {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                  
                  {order.estimatedDeliveryTime && (
                    <div className="text-sm text-gray-500">
                      <Clock size={16} className="inline mr-1" />
                      ETA: {formatTime(order.estimatedDeliveryTime)}
                    </div>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderManagement;
