import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Filters, FilterState } from "@/components/Filters";
import { PropertyCard } from "@/components/PropertyCard";
import { ScamAnalysisModal } from "@/components/ScamAnalysisModal";
import { Property } from "@/data/properties";
import { apiService, ScamAnalysisResponse, SearchResponse } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  Sparkles
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { validateFilters, getActiveFilterCount } from "@/utils/searchValidation";
import { searchCache } from "@/utils/searchCache";
import { localStorageUtils } from "@/utils/localStorage";
import { analytics } from "@/utils/analytics";
import { motion, AnimatePresence } from "framer-motion";

const ITEMS_PER_PAGE = 12;

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(() => localStorageUtils.loadSearchQuery());
  const [currentPage, setCurrentPage] = useState(() => localStorageUtils.loadCurrentPage());
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [scamAnalysis, setScamAnalysis] = useState<ScamAnalysisResponse | null>(null);
  const [showScamModal, setShowScamModal] = useState(false);
  const [showFilters, setShowFilters] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Search results state
  const [searchResults, setSearchResults] = useState<Property[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [lastSearchFilters, setLastSearchFilters] = useState<string>("");

  // All properties for dashboard and localities
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [availableLocalities, setAvailableLocalities] = useState<string[]>([]);
  const { toast } = useToast();

  // Debounce timer ref
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [filters, setFilters] = useState<FilterState>(() => {
    const urlLocality = searchParams.get('locality');
    const urlBhk = searchParams.get('bhk');

    const saved = localStorageUtils.loadFilters();
    const baseFilters = saved || {
      bhkTypes: [],
      rentRange: [5000, 100000],
      depositRange: [0, 200000],
      localities: [],
      furnishing: [],
      contactType: [],
      sortBy: "rent-asc",
    };

    if (urlLocality) baseFilters.localities = [urlLocality];
    if (urlBhk) baseFilters.bhkTypes = [urlBhk];

    return baseFilters;
  });

  useEffect(() => {
    loadAllProperties();
  }, []);

  const loadAllProperties = async () => {
    try {
      setLoading(true);
      const data = await apiService.getProperties();

      if (!data || data.length === 0) {
        setAllProperties([]);
        return;
      }

      setAllProperties(data);

      try {
        const localitiesResponse = await apiService.getLocalities();
        setAvailableLocalities(localitiesResponse.localities || []);
      } catch (error) {
        const uniqueLocalities = Array.from(new Set(data.map(p => p.locality).filter(Boolean)));
        setAvailableLocalities(uniqueLocalities.sort());
      }

      performSearch();
    } catch (error: any) {
      console.error("Error loading properties:", error);
      toast({
        title: "Connection Error",
        description: `${error.message || "Failed to load properties"}. Please ensure the backend is running.`,
        variant: "destructive",
      });
      setAllProperties([]);
    } finally {
      setLoading(false);
    }
  };

  const performSearch = useCallback(async (useCache = true) => {
    if (allProperties.length === 0 && loading) return;

    const validation = validateFilters(filters, searchQuery);
    if (!validation.isValid) {
      setValidationErrors(validation.errors.map(e => e.message));
      setIsSearching(false);
      return;
    }
    setValidationErrors([]);
    setSearchError(null);

    const searchParamsObj: any = {
      query: searchQuery || undefined,
      bhk_types: filters.bhkTypes.length > 0 ? filters.bhkTypes : undefined,
      rent_min: filters.rentRange[0] !== 5000 ? filters.rentRange[0] : undefined,
      rent_max: filters.rentRange[1] !== 100000 ? filters.rentRange[1] : undefined,
      deposit_min: filters.depositRange[0] !== 0 ? filters.depositRange[0] : undefined,
      deposit_max: filters.depositRange[1] !== 200000 ? filters.depositRange[1] : undefined,
      localities: filters.localities.length > 0 ? filters.localities : undefined,
      furnishing: filters.furnishing.length > 0 ? filters.furnishing : undefined,
      contact_type: filters.contactType.length > 0 ? filters.contactType : undefined,
      sort_by: filters.sortBy !== "rent-asc" ? filters.sortBy : undefined,
      page: currentPage,
      page_size: ITEMS_PER_PAGE,
    };

    Object.keys(searchParamsObj).forEach(key =>
      searchParamsObj[key] === undefined && delete searchParamsObj[key]
    );

    const cacheKey = JSON.stringify({ filters: searchParamsObj, page: currentPage });
    if (useCache && cacheKey === lastSearchFilters && searchCache.has(searchParamsObj, currentPage)) {
      const cached = searchCache.get(searchParamsObj, currentPage);
      if (cached) {
        setSearchResults(cached.results);
        setTotalResults(cached.total);
        setIsSearching(false);
        return;
      }
    }

    setIsSearching(true);
    const startTime = Date.now();

    try {
      const response: SearchResponse = await apiService.searchProperties(searchParamsObj);
      const duration = Date.now() - startTime;

      setSearchResults(response.results);
      setTotalResults(response.total);
      setLastSearchFilters(cacheKey);

      searchCache.set(searchParamsObj, currentPage, response.results, response.total);

      analytics.trackSearch({
        filters: {
          bhkCount: filters.bhkTypes.length,
          rentRange: filters.rentRange,
          depositRange: filters.depositRange,
          localityCount: filters.localities.length,
          furnishingCount: filters.furnishing.length,
          contactTypeCount: filters.contactType.length,
          sortBy: filters.sortBy,
        },
        resultCount: response.total,
        duration,
        timestamp: Date.now(),
      });

      localStorageUtils.saveFilters(filters);
      localStorageUtils.saveSearchQuery(searchQuery);
      localStorageUtils.saveCurrentPage(currentPage);
    } catch (error: any) {
      console.error("Search error:", error);
      setSearchError(error.message || "Failed to search properties");
    } finally {
      setIsSearching(false);
    }
  }, [filters, searchQuery, currentPage, allProperties.length, loading]);

  const debouncedSearch = useCallback(
    (delay: number) => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = setTimeout(() => {
        performSearch(true);
      }, delay);
    },
    [performSearch]
  );

  const handleSearch = useCallback(() => {
    setCurrentPage(1);
    performSearch(false);
  }, [performSearch]);

  useEffect(() => {
    if (!loading && allProperties.length > 0) {
      debouncedSearch(500);
    }
  }, [filters, searchQuery, debouncedSearch, loading, allProperties.length]);

  useEffect(() => {
    if (!loading && lastSearchFilters && allProperties.length > 0) {
      performSearch(true);
    }
  }, [currentPage, loading, allProperties.length]);

  const handleCheckScam = async (property: Property) => {
    try {
      const analysis = await apiService.checkScam(property);
      setSelectedProperty(property);
      setScamAnalysis(analysis);
      setShowScamModal(true);
    } catch (error: any) {
      toast({
        title: "Analysis Failed",
        description: error.message || "Failed to analyze property",
        variant: "destructive",
      });
    }
  };

  const resetFilters = () => {
    const urlLocality = searchParams.get('locality');
    const urlBhk = searchParams.get('bhk');

    const defaultFilters: FilterState = {
      bhkTypes: urlBhk ? [urlBhk] : [],
      rentRange: [5000, 100000],
      depositRange: [0, 200000],
      localities: urlLocality ? [urlLocality] : [],
      furnishing: [],
      contactType: [],
      sortBy: "rent-asc",
    };
    setFilters(defaultFilters);
    setSearchQuery("");
    setCurrentPage(1);
    if (!urlLocality && !urlBhk) {
      localStorageUtils.clearAll();
    }
  };

  const totalPages = Math.ceil(totalResults / ITEMS_PER_PAGE);
  const activeFilterCount = getActiveFilterCount(filters, searchQuery);

  // Get unique sources from results
  const sourceCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    searchResults.forEach(p => {
      const source = p.source || 'unknown';
      counts[source] = (counts[source] || 0) + 1;
    });
    return counts;
  }, [searchResults]);

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-[#e2e8f0] font-[Inter] overflow-x-hidden selection:bg-blue-500/30">
      
      {/* Background Mesh (consistent across all pages) */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-40 mix-blend-screen" 
           style={{
             background: `
               radial-gradient(circle at 15% 50%, rgba(14, 165, 233, 0.15) 0%, transparent 40%),
               radial-gradient(circle at 85% 30%, rgba(99, 102, 241, 0.1) 0%, transparent 40%),
               radial-gradient(circle at 50% 100%, rgba(139, 92, 246, 0.05) 0%, transparent 50%)
             `
           }} 
      />

      <div className="relative z-10 pt-20">
        <Navbar onScrapeComplete={loadAllProperties} />

        {/* Page Header */}
        <div className="border-b border-white/5 bg-[#0a0a0c]/80 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h1 className="text-3xl font-[Space_Grotesk] font-bold text-white tracking-tight">GLOBAL DATABASE</h1>
                <p className="text-sky-400/80 text-[10px] uppercase tracking-[0.2em] mt-1 font-mono">
                  {loading ? "INITIALIZING UPLINK..." : `${totalResults.toLocaleString()} RECORDS INTERCEPTED`}
                </p>
              </div>

              {/* Source Badges */}
              {Object.keys(sourceCounts).length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {Object.entries(sourceCounts).map(([source, count]) => (
                    <Badge key={source} variant="secondary" className="text-[10px] uppercase font-mono tracking-wider bg-black/40 border border-white/10 text-slate-300">
                      {source}: <span className="ml-1 text-sky-400">{count}</span>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

          {/* Search Bar */}
          <div className="mt-6 flex gap-3">
            <div className="relative flex-1 max-w-xl">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <Input
                placeholder="Intercept properties by locality, title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-12 bg-[#121215] border border-white/10 rounded-xl focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/50 text-white placeholder:text-slate-600 transition-all font-mono text-sm"
              />
            </div>
            <Button
              variant="outline"
              className="h-12 bg-[#121215] border border-white/10 text-slate-300 hover:bg-white/5 gap-2 rounded-xl md:hidden"
              onClick={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal className="w-5 h-5" />
              {activeFilterCount > 0 && (
                <Badge className="bg-sky-500 text-slate-950 font-bold h-5 w-5 p-0 flex items-center justify-center text-[10px]">
                  {activeFilterCount}
                </Badge>
              )}
            </Button>
            <div className="hidden md:flex gap-1 border border-white/10 bg-[#121215] rounded-xl p-1 h-12 items-center">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                className={`rounded-lg h-9 w-9 p-0 ${viewMode === 'grid' ? 'bg-sky-500 text-slate-950 hover:bg-sky-400' : 'text-slate-400 hover:bg-white/5'}`}
                onClick={() => setViewMode('grid')}
              >
                <LayoutGrid className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                className={`rounded-lg h-9 w-9 p-0 ${viewMode === 'list' ? 'bg-sky-500 text-slate-950 hover:bg-sky-400' : 'text-slate-400 hover:bg-white/5'}`}
                onClick={() => setViewMode('list')}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Filters Sidebar */}
          <AnimatePresence>
            {showFilters && (
              <motion.aside
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="lg:w-80 shrink-0"
              >
                <div className="glass-card p-4 sticky top-20">
                  <Filters
                    filters={filters}
                    onFilterChange={setFilters}
                    onReset={resetFilters}
                    onSearch={handleSearch}
                    availableLocalities={availableLocalities}
                    isSearching={isSearching}
                    activeFilterCount={activeFilterCount}
                    searchQuery={searchQuery}
                  />
                </div>
              </motion.aside>
            )}
          </AnimatePresence>

          {/* Results Section */}
          <main className="flex-1 min-w-0">
            {/* Loading State */}
            {isSearching && (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="relative">
                  <RefreshCw className="w-10 h-10 animate-spin text-primary" />
                  <Sparkles className="w-4 h-4 absolute -top-1 -right-1 text-accent animate-pulse" />
                </div>
                <p className="mt-4 text-muted-foreground">Searching properties...</p>
              </div>
            )}

            {/* Error State */}
            {searchError && !isSearching && (
              <div className="glass-card p-6 border-destructive/50 bg-destructive/5 mb-6">
                <p className="text-destructive">{searchError}</p>
              </div>
            )}

            {/* Results Grid */}
            {!isSearching && (
              <>
                {searchResults.length > 0 ? (
                  <motion.div
                    className={`grid gap-5 ${viewMode === 'grid'
                      ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
                      : 'grid-cols-1'
                      }`}
                    initial="hidden"
                    animate="visible"
                    variants={{
                      visible: { transition: { staggerChildren: 0.05 } }
                    }}
                  >
                    {searchResults.map((property, index) => (
                      <motion.div
                        key={property.id}
                        variants={{
                          hidden: { opacity: 0, y: 20 },
                          visible: { opacity: 1, y: 0 }
                        }}
                      >
                        <PropertyCard
                          property={property}
                          onCheckScam={handleCheckScam}
                        />
                      </motion.div>
                    ))}
                  </motion.div>
                ) : (
                  <div className="text-center py-20 glass-card">
                    <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                      <Search className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">No properties found</h3>
                    <p className="text-muted-foreground mb-6">
                      Try adjusting your filters or search terms
                    </p>
                    <Button onClick={resetFilters} variant="outline" className="rounded-xl">
                      Reset Filters
                    </Button>
                  </div>
                )}
              </>
            )}

            {/* Pagination */}
            {totalPages > 1 && !isSearching && (
              <div className="flex items-center justify-between mt-8 pt-6 border-t">
                <div className="text-sm text-muted-foreground">
                  Page <span className="font-medium text-foreground">{currentPage}</span> of{" "}
                  <span className="font-medium text-foreground">{totalPages}</span>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="rounded-xl gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="rounded-xl gap-1"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      <ScamAnalysisModal
        property={selectedProperty}
        analysis={scamAnalysis}
        open={showScamModal}
        onClose={() => {
          setShowScamModal(false);
          setSelectedProperty(null);
          setScamAnalysis(null);
        }}
      />
      </div>
    </div>
  );
};

export default SearchPage;
