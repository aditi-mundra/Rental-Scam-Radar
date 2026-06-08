import { useState, useEffect, useCallback, useRef } from "react";
import { Shield, ShieldCheck, AlertTriangle, ShieldOff, OctagonAlert, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { apiService, ScamAnalysisResponse } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { RadialBarChart, RadialBar, Cell, ResponsiveContainer } from "recharts";
import { getRiskLevel } from "@/utils/riskUtils";

interface QuickScamCheckProps {
  onNavigateToSearch?: (locality: string, bhk: string) => void;
}

export const QuickScamCheck = ({ onNavigateToSearch }: QuickScamCheckProps) => {
  const [locality, setLocality] = useState("");
  const [bhk, setBhk] = useState("");
  const [rent, setRent] = useState("");
  const [deposit, setDeposit] = useState("");
  const [furnishing, setFurnishing] = useState("");
  const [title, setTitle] = useState("");
  const [localities, setLocalities] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [contactType, setContactType] = useState("Not Specified");
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<ScamAnalysisResponse | null>(null);
  const { toast } = useToast();
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Fetch localities on mount
  useEffect(() => {
    const fetchLocalities = async () => {
      try {
        const response = await apiService.getLocalities();
        setLocalities(response.localities || []);
        console.log(`Loaded ${response.count} localities for autocomplete`);
      } catch (error) {
        console.error("Error fetching localities:", error);
        toast({
          title: "Error Loading Localities",
          description: "Could not load locality suggestions. Please type carefully.",
          variant: "destructive",
        });
        setLocalities([]);
      }
    };
    fetchLocalities();
  }, [toast]);

  // Debounced locality autocomplete
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    const searchTerm = locality.trim().toLowerCase();
    if (searchTerm.length >= 2) {
      debounceTimerRef.current = setTimeout(() => {
        const filtered = localities
          .filter(loc => loc.toLowerCase().includes(searchTerm))
          .slice(0, 5);
        console.log(`Found ${filtered.length} matches for "${searchTerm}"`);
        setSuggestions(filtered);
        setShowSuggestions(filtered.length > 0);
      }, 300);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [locality, localities]);

  // Hide suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (inputRef.current && !inputRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSuggestionClick = (suggestion: string) => {
    setLocality(suggestion);
    setShowSuggestions(false);
  };

  const handleCheck = async () => {
    // Validation
    if (!locality.trim() || !bhk || !rent) {
      toast({
        title: "Missing Required Fields",
        description: "Please fill in Locality, BHK Type, and Monthly Rent",
        variant: "destructive",
      });
      return;
    }

    const rentNum = parseFloat(rent);
    if (isNaN(rentNum) || rentNum <= 0) {
      toast({
        title: "Invalid Rent",
        description: "Please enter a valid monthly rent amount",
        variant: "destructive",
      });
      return;
    }

    setChecking(true);
    setResult(null);

    try {
      const depositNum = deposit ? parseFloat(deposit) : rentNum * 2; // Default 2x rent if not provided

      const property = {
        id: "quick_check",
        title: title || `${bhk} in ${locality}`,
        rent: rentNum,
        deposit: depositNum,
        bhk: bhk,
        area: "Not Specified",
        locality: locality,
        furnishing: furnishing || "Not Specified",
        contact_type: contactType,
      };

      const analysis = await apiService.checkScam(property);
      setResult(analysis);
    } catch (error: any) {
      console.error("Error checking scam:", error);
      toast({
        title: "Check Failed",
        description: error.message || "Failed to analyze property. Please try again.",
        variant: "destructive",
      });
    } finally {
      setChecking(false);
    }
  };

  const riskLevel = result ? getRiskLevel(result.risk_score) : null;
  
  // Get color for gauge based on risk level
  const getGaugeColor = (level: string | undefined) => {
    switch (level) {
      case 'Severe': return '#dc2626'; // red-600
      case 'High': return '#f97316'; // orange-500
      case 'Medium': return '#eab308'; // yellow-600
      case 'Low': return '#22c55e'; // green-500
      default: return '#3b82f6'; // blue-500
    }
  };
  
  const gaugeData = result ? [
    { name: "Risk", value: result.risk_score, fill: getGaugeColor(riskLevel?.level) }
  ] : [];

  return (
    <div className="w-full max-w-3xl mx-auto">
      <Card className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border-0">
        <CardHeader className="text-center pb-4">
          <div className="flex justify-center mb-4">
            <div className="bg-blue-100 rounded-full p-4">
              <Shield className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">
            Quick Scam Radar Check
          </CardTitle>
          <p className="text-gray-500 text-sm mt-2">
            Analyze any property listing for potential scam indicators
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Locality Input with Autocomplete */}
          <div className="space-y-2 relative">
            <Label htmlFor="locality" className="text-sm font-semibold">
              Locality <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <Input
                ref={inputRef}
                id="locality"
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                onFocus={() => {
                  if (suggestions.length > 0) {
                    setShowSuggestions(true);
                  }
                }}
                placeholder="Type to search locality (min 2 chars)"
                className="rounded-xl border-gray-300 focus:ring-2 focus:ring-blue-400 h-12"
              />
              {locality.length >= 2 && localities.length === 0 && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground text-sm">
                  Loading...
                </div>
              )}
            </div>
            {/* Suggestions Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-auto">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    className="w-full px-4 py-2 text-left hover:bg-blue-50 cursor-pointer text-sm transition-colors"
                    onClick={() => handleSuggestionClick(suggestion)}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* BHK Type */}
          <div className="space-y-2">
            <Label htmlFor="bhk" className="text-sm font-semibold">
              BHK Type <span className="text-red-500">*</span>
            </Label>
            <Select value={bhk} onValueChange={setBhk}>
              <SelectTrigger className="rounded-xl border-gray-300 focus:ring-2 focus:ring-blue-400 h-12">
                <SelectValue placeholder="Select BHK Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1 BHK">1 BHK</SelectItem>
                <SelectItem value="2 BHK">2 BHK</SelectItem>
                <SelectItem value="3 BHK">3 BHK</SelectItem>
                <SelectItem value="4 BHK">4 BHK</SelectItem>
                <SelectItem value="5 BHK">5 BHK</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Rent and Deposit Row */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="rent" className="text-sm font-semibold">
                Monthly Rent (₹) <span className="text-red-500">*</span>
              </Label>
              <Input
                id="rent"
                type="number"
                value={rent}
                onChange={(e) => setRent(e.target.value)}
                placeholder="28000"
                className="rounded-xl border-gray-300 focus:ring-2 focus:ring-blue-400 h-12"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="deposit" className="text-sm font-semibold">
                Deposit (₹)
              </Label>
              <Input
                id="deposit"
                type="number"
                value={deposit}
                onChange={(e) => setDeposit(e.target.value)}
                placeholder="56000"
                className="rounded-xl border-gray-300 focus:ring-2 focus:ring-blue-400 h-12"
              />
            </div>
          </div>

          {/* Contact Type */}
          <div className="space-y-2">
            <Label htmlFor="contactType" className="text-sm font-semibold">
              Listed By <span className="text-red-500">*</span>
            </Label>
            <Select value={contactType} onValueChange={setContactType}>
              <SelectTrigger className="rounded-xl border-gray-300 focus:ring-2 focus:ring-blue-400 h-12">
                <SelectValue placeholder="Select who listed this property" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Owner">Owner</SelectItem>
                <SelectItem value="Broker">Broker/Agent</SelectItem>
                <SelectItem value="Not Specified">Not Specified</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Furnishing */}
          <div className="space-y-2">
            <Label htmlFor="furnishing" className="text-sm font-semibold">
              Furnishing Status
            </Label>
            <Select value={furnishing} onValueChange={setFurnishing}>
              <SelectTrigger className="rounded-xl border-gray-300 focus:ring-2 focus:ring-blue-400 h-12">
                <SelectValue placeholder="Select Furnishing Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Unfurnished">Unfurnished</SelectItem>
                <SelectItem value="Semi-Furnished">Semi-Furnished</SelectItem>
                <SelectItem value="Fully-Furnished">Fully-Furnished</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Property Title (Optional) */}
          <div className="space-y-2">
            <Label htmlFor="title" className="text-sm font-semibold">
              Property Title (Optional)
            </Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., 2 BHK Apartment in Koregaon Park"
              className="rounded-xl border-gray-300 focus:ring-2 focus:ring-blue-400 h-12"
            />
          </div>

          {/* Check Button */}
          <Button
            onClick={handleCheck}
            disabled={checking}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-6 font-semibold text-lg flex items-center justify-center gap-2"
          >
            {checking ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <ShieldCheck className="w-5 h-5" />
                Check for Scam
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Result Section */}
      <AnimatePresence>
        {result && riskLevel && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="mt-6"
          >
            <Card className={`${riskLevel.bgColor} border-2 ${riskLevel.borderColor} rounded-2xl shadow-lg`}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    {riskLevel.level === 'Severe' && <OctagonAlert className="w-8 h-8 text-red-600" />}
                    {riskLevel.level === 'High' && <AlertTriangle className="w-8 h-8 text-orange-600" />}
                    {riskLevel.level === 'Medium' && <ShieldOff className="w-8 h-8 text-yellow-600" />}
                    {riskLevel.level === 'Low' && <ShieldCheck className="w-8 h-8 text-green-600" />}
                    <div>
                      <h3 className="text-xl font-bold">{riskLevel.level} Risk</h3>
                      <p className="text-sm text-gray-600">Risk Score: {result.risk_score}/100</p>
                    </div>
                  </div>
                  {result.confidence && (
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Confidence</p>
                      <p className="text-lg font-bold">{Math.round(result.confidence * 100)}%</p>
                    </div>
                  )}
                </div>

                {/* Gauge Chart */}
                <div className="my-6 h-48 relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadialBarChart
                      innerRadius="60%"
                      outerRadius="90%"
                      data={gaugeData}
                      startAngle={180}
                      endAngle={0}
                    >
                      <RadialBar
                        dataKey="value"
                        cornerRadius={10}
                        fill={getGaugeColor(riskLevel.level)}
                      >
                        <Cell fill={getGaugeColor(riskLevel.level)} />
                      </RadialBar>
                    </RadialBarChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="text-center">
                      <p className="text-4xl font-bold">{result.risk_score}</p>
                      <p className="text-sm text-gray-600">Risk Score</p>
                    </div>
                  </div>
                </div>

                {/* Red Flags */}
                <div className="mb-4">
                  <h4 className="font-semibold mb-2">Detected Red Flags:</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    {result.red_flags.map((flag, idx) => (
                      <li key={idx} className="text-gray-700">{flag}</li>
                    ))}
                  </ul>
                </div>

                {/* Market Comparison */}
                {result.market_comparison && result.market_comparison.average_rent > 0 && (
                  <div className="mb-4 p-4 bg-white/50 rounded-lg">
                    <h4 className="font-semibold mb-2">Market Comparison:</h4>
                    <p className="text-sm">
                      Average {bhk} rent in {locality}: ₹{result.market_comparison.average_rent.toLocaleString()}
                    </p>
                    <p className="text-sm">
                      Your listing: ₹{parseFloat(rent).toLocaleString()} ({Math.abs(result.market_comparison.deviation_percentage).toFixed(0)}% {result.market_comparison.deviation_percentage > 0 ? 'below' : 'above'} average)
                    </p>
                    {result.percentile && (
                      <p className="text-sm mt-1">
                        This listing is {result.percentile.toFixed(0)}% {result.percentile > 50 ? 'more expensive' : 'cheaper'} than similar properties
                      </p>
                    )}
                  </div>
                )}

                {/* Recommendation */}
                <div className="mb-4 p-4 bg-white/70 rounded-lg">
                  <p className="text-sm font-medium">{result.recommendation}</p>
                </div>

                {/* Compare Button */}
                {onNavigateToSearch && (
                  <Button
                    onClick={() => onNavigateToSearch(locality, bhk)}
                    variant="outline"
                    className="w-full rounded-xl"
                  >
                    Compare Similar Listings
                  </Button>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

