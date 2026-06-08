// Analytics tracking for search events
// Respects privacy: does not log full user data or sensitive info

export interface SearchAnalytics {
  filters: {
    bhkCount: number;
    rentRange: [number, number];
    depositRange: [number, number];
    localityCount: number;
    furnishingCount: number;
    contactTypeCount: number;
    sortBy: string;
  };
  resultCount: number;
  duration: number;
  timestamp: number;
}

export const analytics = {
  // Track search submission
  trackSearch: (analytics: SearchAnalytics): void => {
    try {
      // Only log non-sensitive metadata
      console.log("📊 Search Analytics:", {
        activeFilters: analytics.filters.bhkCount + 
                       analytics.filters.localityCount + 
                       analytics.filters.furnishingCount + 
                       analytics.filters.contactTypeCount,
        resultCount: analytics.resultCount,
        duration: `${analytics.duration}ms`,
        timestamp: new Date(analytics.timestamp).toISOString(),
      });

      // In production, you could send this to an analytics service
      // Example: analyticsService.track('search_submitted', analytics);
    } catch (error) {
      console.warn("Failed to track search analytics:", error);
    }
  },

  // Track search error
  trackSearchError: (error: Error, filters: any): void => {
    try {
      console.error("📊 Search Error Analytics:", {
        error: error.message,
        errorType: error.name,
        timestamp: new Date().toISOString(),
        // Don't log full filter details for privacy
      });
    } catch (err) {
      console.warn("Failed to track search error:", err);
    }
  },
};


