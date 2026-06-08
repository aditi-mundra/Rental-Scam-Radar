import { FilterState } from "@/components/Filters";

const STORAGE_KEYS = {
  FILTERS: "rental_scam_radar_filters",
  SEARCH_QUERY: "rental_scam_radar_search_query",
  SELECTED_PROPERTY_TYPE: "rental_scam_radar_property_type",
  CURRENT_PAGE: "rental_scam_radar_current_page",
};

export const localStorageUtils = {
  // Save filters to localStorage
  saveFilters: (filters: FilterState): void => {
    try {
      localStorage.setItem(STORAGE_KEYS.FILTERS, JSON.stringify(filters));
    } catch (error) {
      console.warn("Failed to save filters to localStorage:", error);
    }
  },

  // Load filters from localStorage
  loadFilters: (): FilterState | null => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.FILTERS);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.warn("Failed to load filters from localStorage:", error);
    }
    return null;
  },

  // Save search query
  saveSearchQuery: (query: string): void => {
    try {
      localStorage.setItem(STORAGE_KEYS.SEARCH_QUERY, query);
    } catch (error) {
      console.warn("Failed to save search query to localStorage:", error);
    }
  },

  // Load search query
  loadSearchQuery: (): string => {
    try {
      return localStorage.getItem(STORAGE_KEYS.SEARCH_QUERY) || "";
    } catch (error) {
      console.warn("Failed to load search query from localStorage:", error);
      return "";
    }
  },

  // Save selected property type
  savePropertyType: (type: string): void => {
    try {
      localStorage.setItem(STORAGE_KEYS.SELECTED_PROPERTY_TYPE, type);
    } catch (error) {
      console.warn("Failed to save property type to localStorage:", error);
    }
  },

  // Load selected property type
  loadPropertyType: (): string => {
    try {
      return localStorage.getItem(STORAGE_KEYS.SELECTED_PROPERTY_TYPE) || "all";
    } catch (error) {
      console.warn("Failed to load property type from localStorage:", error);
      return "all";
    }
  },

  // Save current page
  saveCurrentPage: (page: number): void => {
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENT_PAGE, page.toString());
    } catch (error) {
      console.warn("Failed to save current page to localStorage:", error);
    }
  },

  // Load current page
  loadCurrentPage: (): number => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CURRENT_PAGE);
      return stored ? parseInt(stored, 10) : 1;
    } catch (error) {
      console.warn("Failed to load current page from localStorage:", error);
      return 1;
    }
  },

  // Clear all stored data
  clearAll: (): void => {
    try {
      Object.values(STORAGE_KEYS).forEach((key) => {
        localStorage.removeItem(key);
      });
    } catch (error) {
      console.warn("Failed to clear localStorage:", error);
    }
  },
};


