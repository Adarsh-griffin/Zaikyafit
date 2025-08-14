const axios = require('axios');

/**
 * Calculate distance between two points using Haversine formula
 * @param {number} lat1 - Latitude of first point
 * @param {number} lon1 - Longitude of first point
 * @param {number} lat2 - Latitude of second point
 * @param {number} lon2 - Longitude of second point
 * @returns {number} Distance in kilometers
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

/**
 * Get coordinates from address using geocoding service
 * @param {string} address - Address to geocode
 * @returns {Promise<{lat: number, lng: number}>} Coordinates
 */
async function getCoordinatesFromAddress(address) {
  try {
    // Using a free geocoding service (you can replace with Google Maps API for better accuracy)
    const response = await axios.get(`https://nominatim.openstreetmap.org/search`, {
      params: {
        q: address,
        format: 'json',
        limit: 1,
        countrycodes: 'in' // Restrict to India
      },
      headers: {
        'User-Agent': 'ZaikyaApp/1.0'
      }
    });

    if (response.data && response.data.length > 0) {
      const location = response.data[0];
      return {
        lat: parseFloat(location.lat),
        lng: parseFloat(location.lon)
      };
    } else {
      throw new Error('Address not found');
    }
  } catch (error) {
    console.error('Geocoding error:', error);
    // Fallback to a default location (Delhi) if geocoding fails
    return {
      lat: 28.6139,
      lng: 77.2090
    };
  }
}

/**
 * Extract pincode from address string
 * @param {string} address - Full address
 * @returns {string|null} Extracted pincode
 */
function extractPincode(address) {
  const pincodeRegex = /\b\d{6}\b/;
  const match = address.match(pincodeRegex);
  return match ? match[0] : null;
}

/**
 * Find nearby cloud kitchens based on coordinates and delivery zones
 * @param {Array} cloudKitchens - Array of cloud kitchen documents
 * @param {number} customerLat - Customer latitude
 * @param {number} customerLng - Customer longitude
 * @param {string} customerPincode - Customer pincode
 * @param {number} maxDistance - Maximum distance in kilometers (default: 15)
 * @returns {Array} Sorted array of nearby cloud kitchens with distance
 */
function findNearbyKitchens(cloudKitchens, customerLat, customerLng, customerPincode, maxDistance = 15) {
  const nearbyKitchens = [];

  for (const kitchen of cloudKitchens) {
    // Check if kitchen is active and verified
    if (!kitchen.isActive || !kitchen.isVerified) {
      continue;
    }

    // Calculate distance
    const distance = calculateDistance(
      customerLat, 
      customerLng, 
      kitchen.address.coordinates.lat, 
      kitchen.address.coordinates.lng
    );

    // Check if within maximum distance
    if (distance > maxDistance) {
      continue;
    }

    // Check if kitchen delivers to customer's pincode
    let deliversToPincode = false;
    let deliveryFee = 50; // Default delivery fee
    let estimatedTime = 45; // Default estimated time

    if (customerPincode) {
      const deliveryZone = kitchen.deliveryZones.find(zone => zone.pincode === customerPincode);
      if (deliveryZone) {
        deliversToPincode = true;
        deliveryFee = deliveryZone.deliveryFee;
        estimatedTime = deliveryZone.estimatedTime;
      }
    }

    // If no specific pincode delivery zone, check if kitchen is within reasonable distance
    if (!deliversToPincode && distance <= 10) {
      deliversToPincode = true;
      deliveryFee = Math.round(distance * 5); // ₹5 per km
      estimatedTime = Math.round(30 + distance * 2); // Base 30 mins + 2 mins per km
    }

    if (deliversToPincode) {
      nearbyKitchens.push({
        ...kitchen.toObject(),
        distance: parseFloat(distance.toFixed(2)),
        deliveryFee,
        estimatedDeliveryTime: estimatedTime,
        score: calculateKitchenScore(kitchen, distance)
      });
    }
  }

  // Sort by score (higher is better) then by distance
  return nearbyKitchens.sort((a, b) => {
    if (Math.abs(a.score - b.score) < 0.1) {
      return a.distance - b.distance;
    }
    return b.score - a.score;
  });
}

/**
 * Calculate kitchen score based on rating, distance, and other factors
 * @param {Object} kitchen - Cloud kitchen object
 * @param {number} distance - Distance in kilometers
 * @returns {number} Score (0-100)
 */
function calculateKitchenScore(kitchen, distance) {
  let score = 0;

  // Rating score (40% weight)
  const ratingScore = (kitchen.rating.average / 5) * 40;
  score += ratingScore;

  // Distance score (30% weight) - closer is better
  const maxDistance = 15;
  const distanceScore = ((maxDistance - distance) / maxDistance) * 30;
  score += Math.max(0, distanceScore);

  // Order completion rate (20% weight)
  const completionRate = kitchen.metrics.totalOrders > 0 
    ? (kitchen.metrics.completedOrders / kitchen.metrics.totalOrders) 
    : 0.5;
  score += completionRate * 20;

  // Currently open bonus (10% weight)
  if (kitchen.isCurrentlyOpen) {
    score += 10;
  }

  // Verified kitchen bonus
  if (kitchen.isVerified) {
    score += 5;
  }

  return Math.min(100, Math.max(0, score));
}

/**
 * Get estimated delivery time considering traffic and kitchen preparation
 * @param {number} distance - Distance in kilometers
 * @param {number} preparationTime - Kitchen preparation time in minutes
 * @param {string} timeOfDay - 'peak' or 'normal'
 * @returns {number} Estimated total time in minutes
 */
function calculateDeliveryTime(distance, preparationTime = 30, timeOfDay = 'normal') {
  // Base travel time: 3 minutes per km in normal traffic, 5 minutes per km in peak traffic
  const travelTimePerKm = timeOfDay === 'peak' ? 5 : 3;
  const travelTime = distance * travelTimePerKm;
  
  // Add buffer time
  const bufferTime = 10;
  
  return Math.round(preparationTime + travelTime + bufferTime);
}

/**
 * Check if current time is peak hours
 * @returns {boolean} True if peak hours
 */
function isPeakHours() {
  const now = new Date();
  const hour = now.getHours();
  
  // Peak hours: 12-2 PM and 7-9 PM
  return (hour >= 12 && hour <= 14) || (hour >= 19 && hour <= 21);
}

module.exports = {
  calculateDistance,
  getCoordinatesFromAddress,
  extractPincode,
  findNearbyKitchens,
  calculateKitchenScore,
  calculateDeliveryTime,
  isPeakHours
};
