import axios from 'axios';
import { Property } from '@/data/properties';
import { ScamAnalysis } from '@/utils/scamDetection';

const API_BASE_URL = 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 3000, // 3 second timeout
});

// Add request interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
      console.error('Backend connection error:', error);
      throw new Error('Cannot connect to backend. Please ensure the backend server is running on http://127.0.0.1:8000');
    }
    throw error;
  }
);

export interface PropertySearchParams {
  query?: string;
  bhk_types?: string[];
  rent_min?: number;
  rent_max?: number;
  deposit_min?: number;
  deposit_max?: number;
  localities?: string[];
  furnishing?: string[];
  contact_type?: string[];
  sort_by?: string;
  page?: number;
  page_size?: number;
}

export interface SearchResponse {
  results: Property[];
  total: number;
  page: number;
  page_size: number;
  aggregations?: {
    avgRent?: number;
    medianRent?: number;
    countsByBhk?: Record<string, number>;
    topLocalities?: Array<{ locality: string; count: number }>;
  };
}

export interface ScamAnalysisResponse {
  risk_score: number;
  risk_level: 'Low' | 'Medium' | 'High' | 'Severe';
  red_flags: string[];
  market_comparison: {
    average_rent: number;
    median_rent: number;
    deviation_percentage: number;
    percentile: number;
  };
  recommendation: string;
  confidence?: number;
  percentile?: number;
}

export interface VisualizationData {
  top_localities: Array<{
    locality: string;
    average_rent: number;
    count: number;
  }>;
  bhk_distribution: Array<{
    bhk: string;
    count: number;
    average_rent: number;
  }>;
  furnishing_distribution: Array<{
    name: string;
    value: number;
  }>;
  summary_stats: {
    total_properties: number;
    average_rent: number;
    median_rent: number;
    min_rent: number;
    max_rent: number;
    unique_localities: number;
  };
}

export const apiService = {
  // Get all properties
  async getProperties(source?: 'sample' | 'live'): Promise<Property[]> {
    try {
      const params = source ? { source } : {};
      console.log('🔍 Fetching properties from:', `${API_BASE_URL}/properties`, params);
      const response = await api.get<Property[]>('/properties', { params });
      console.log('✅ Properties received:', response.data.length, 'properties');
      if (response.data.length > 0) {
        console.log('📋 First property:', response.data[0]);
      }
      return response.data;
    } catch (error: any) {
      console.error('❌ Error fetching properties:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      throw error;
    }
  },

  // Search properties with filters
  async searchProperties(params: PropertySearchParams): Promise<SearchResponse> {
    try {
      console.log('🔍 Searching properties with filters:', params);
      const response = await api.post<SearchResponse>('/search', params);
      console.log('✅ Search results received:', response.data.total, 'total,', response.data.results.length, 'on page');
      return response.data;
    } catch (error: any) {
      console.error('❌ Error searching properties:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      throw error;
    }
  },

  // Check scam risk for a property
  async checkScam(property: Property): Promise<ScamAnalysisResponse> {
    const response = await api.post<ScamAnalysisResponse>('/check_scam', property);
    return response.data;
  },

  // Get visualization data
  async getVisualizations(): Promise<VisualizationData> {
    const response = await api.get<VisualizationData>('/visualizations');
    return response.data;
  },

  // Get localities for autocomplete
  async getLocalities(): Promise<{ localities: string[]; count: number }> {
    const response = await api.get<{ localities: string[]; count: number }>('/localities');
    return response.data;
  },

  // Trigger multi-site scraping
  async triggerScrape(
    city: string = 'pune',
    maxPages: number = 2,
    force: boolean = false,
    sites: string[] = ['magicbricks', '99acres']
  ): Promise<{
    message: string;
    total_properties: number;
    file: string;
    file_path?: string;
    using_existing?: boolean;
    replaced_sample_data?: boolean;
    warning?: string;
    is_sample_data?: boolean;
    sources?: string[];
    properties_by_source?: Record<string, number>;
  }> {
    const sitesParam = sites.join(',');
    const response = await api.post(
      `/scrape?city=${city}&max_pages=${maxPages}&force=${force}&sites=${sitesParam}`,
      null,
      {
        timeout: 300000, // 5 minute timeout for multi-site scraping
      }
    );
    return response.data;
  },
};

