// Guest Manager Utility for MyZaikya
export const GuestManager = {
  // Initialize guest mode
  initializeGuest: () => {
    const guestData = {
      id: 'guest_' + Date.now(),
      name: 'Guest User',
      preferences: {
        allergies: [],
        diet: '',
        favorites: [],
        recentRecipes: [],
        searchHistory: []
      },
      session: {
        startTime: new Date().toISOString(),
        recipesGenerated: 0,
        ingredientsSearched: [],
        timeSpent: 0
      }
    };
    
    localStorage.setItem('guestMode', 'true');
    localStorage.setItem('guestData', JSON.stringify(guestData));
    return guestData;
  },

  // Get guest data
  getGuestData: () => {
    const data = localStorage.getItem('guestData');
    return data ? JSON.parse(data) : null;
  },

  // Update guest data
  updateGuestData: (updates) => {
    const currentData = GuestManager.getGuestData();
    if (currentData) {
      const updatedData = { ...currentData, ...updates };
      localStorage.setItem('guestData', JSON.stringify(updatedData));
      return updatedData;
    }
    return null;
  },

  // Add to favorites
  addToFavorites: (recipe) => {
    const guestData = GuestManager.getGuestData();
    if (guestData) {
      const existingFavorites = guestData.preferences.favorites || [];
      const isAlreadyFavorite = existingFavorites.some(fav => fav.id === recipe.id);
      
      if (!isAlreadyFavorite) {
        const updatedFavorites = [...existingFavorites, {
          ...recipe,
          addedAt: new Date().toISOString()
        }];
        
        return GuestManager.updateGuestData({
          preferences: {
            ...guestData.preferences,
            favorites: updatedFavorites
          }
        });
      }
    }
    return null;
  },

  // Add to recent recipes
  addToRecentRecipes: (recipe) => {
    const guestData = GuestManager.getGuestData();
    if (guestData) {
      const recentRecipes = guestData.preferences.recentRecipes || [];
      const filteredRecent = recentRecipes.filter(r => r.id !== recipe.id);
      const updatedRecent = [{
        ...recipe,
        viewedAt: new Date().toISOString()
      }, ...filteredRecent].slice(0, 10); // Keep only last 10
      
      return GuestManager.updateGuestData({
        preferences: {
          ...guestData.preferences,
          recentRecipes: updatedRecent
        }
      });
    }
    return null;
  },

  // Track ingredient search
  trackIngredientSearch: (ingredient) => {
    const guestData = GuestManager.getGuestData();
    if (guestData) {
      const searchHistory = guestData.preferences.searchHistory || [];
      const updatedHistory = [ingredient, ...searchHistory.filter(i => i !== ingredient)].slice(0, 20);
      
      return GuestManager.updateGuestData({
        preferences: {
          ...guestData.preferences,
          searchHistory: updatedHistory
        }
      });
    }
    return null;
  },

  // Update session stats
  updateSessionStats: (updates) => {
    const guestData = GuestManager.getGuestData();
    if (guestData) {
      return GuestManager.updateGuestData({
        session: {
          ...guestData.session,
          ...updates
        }
      });
    }
    return null;
  },

  // Check if user is guest
  isGuestMode: () => {
    return localStorage.getItem('guestMode') === 'true' && !localStorage.getItem('token');
  },

  // Clear guest data (when user logs in)
  clearGuestData: () => {
    localStorage.removeItem('guestMode');
    localStorage.removeItem('guestData');
  },

  // Get guest session summary
  getSessionSummary: () => {
    const guestData = GuestManager.getGuestData();
    if (guestData) {
      return {
        recipesGenerated: guestData.session.recipesGenerated || 0,
        ingredientsSearched: guestData.session.ingredientsSearched?.length || 0,
        favoritesAdded: guestData.preferences.favorites?.length || 0,
        sessionDuration: Date.now() - new Date(guestData.session.startTime).getTime()
      };
    }
    return null;
  }
};

export default GuestManager;
