import { useState, useEffect, useRef } from "react";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Checkbox } from "./ui/checkbox";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Slider } from "./ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Search, Loader2 } from "lucide-react";
import { Badge } from "./ui/badge";

// Locality Autocomplete Component
const LocalityAutocomplete = ({
  localities,
  selectedLocalities,
  onLocalitiesChange,
}: {
  localities: string[];
  selectedLocalities: string[];
  onLocalitiesChange: (localities: string[]) => void;
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (searchTerm.trim().length >= 2) {
      debounceTimerRef.current = setTimeout(() => {
        const filtered = localities.filter(loc =>
          loc.toLowerCase().includes(searchTerm.toLowerCase()) &&
          !selectedLocalities.includes(loc)
        ).slice(0, 5);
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
  }, [searchTerm, localities, selectedLocalities]);

  const handleSuggestionClick = (suggestion: string) => {
    onLocalitiesChange([...selectedLocalities, suggestion]);
    setSearchTerm("");
    setShowSuggestions(false);
  };

  const handleRemoveLocality = (locality: string) => {
    onLocalitiesChange(selectedLocalities.filter(l => l !== locality));
  };

  return (
    <div className="space-y-2">
      <div className="relative">
        <Input
          ref={inputRef}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onFocus={() => {
            if (suggestions.length > 0) setShowSuggestions(true);
          }}
          onBlur={() => {
            setTimeout(() => setShowSuggestions(false), 200);
          }}
          placeholder="Search localities..."
          className="text-sm"
        />
        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
            {suggestions.map((suggestion, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSuggestionClick(suggestion)}
                className="w-full text-left px-4 py-2 hover:bg-blue-50 transition-colors text-sm"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
      </div>
      
      {/* Selected Localities */}
      {selectedLocalities.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedLocalities.map((locality) => (
            <Badge key={locality} variant="secondary" className="flex items-center gap-1">
              {locality}
              <button
                type="button"
                onClick={() => handleRemoveLocality(locality)}
                className="ml-1 hover:text-destructive"
              >
                ×
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
};

export interface FilterState {
  bhkTypes: string[];
  rentRange: [number, number];
  depositRange: [number, number];
  localities: string[];
  furnishing: string[];
  contactType: string[];
  sortBy: string;
}

interface FiltersProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  onReset: () => void;
  onSearch: () => void;
  availableLocalities: string[];
  isSearching?: boolean;
  activeFilterCount?: number;
  searchQuery?: string;
}

export const Filters = ({ 
  filters, 
  onFilterChange, 
  onReset, 
  onSearch,
  availableLocalities,
  isSearching = false,
  activeFilterCount = 0,
  searchQuery = ""
}: FiltersProps) => {
  const bhkOptions = ["1 BHK", "2 BHK", "3 BHK", "4 BHK", "5 BHK"];
  const furnishingOptions = ["Fully-Furnished", "Semi-Furnished", "Unfurnished", "Not Specified"];
  const contactOptions = ["Owner", "Broker"];

  const handleBhkToggle = (bhk: string) => {
    const newBhkTypes = filters.bhkTypes.includes(bhk)
      ? filters.bhkTypes.filter((b) => b !== bhk)
      : [...filters.bhkTypes, bhk];
    onFilterChange({ ...filters, bhkTypes: newBhkTypes });
  };

  const handleFurnishingToggle = (furnishing: string) => {
    const newFurnishing = filters.furnishing.includes(furnishing)
      ? filters.furnishing.filter((f) => f !== furnishing)
      : [...filters.furnishing, furnishing];
    onFilterChange({ ...filters, furnishing: newFurnishing });
  };

  const handleContactToggle = (contact: string) => {
    const newContactType = filters.contactType.includes(contact)
      ? filters.contactType.filter((c) => c !== contact)
      : [...filters.contactType, contact];
    onFilterChange({ ...filters, contactType: newContactType });
  };

  const handleLocalityToggle = (locality: string) => {
    const newLocalities = filters.localities.includes(locality)
      ? filters.localities.filter((l) => l !== locality)
      : [...filters.localities, locality];
    onFilterChange({ ...filters, localities: newLocalities });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      onSearch();
    }
  };

  return (
    <Card className="sticky top-4 bg-[#121215] border-white/5 shadow-2xl text-slate-300">
      <CardHeader>
        <CardTitle className="flex items-center justify-between font-[Space_Grotesk] text-white">
          <span>Filters</span>
          <div className="flex gap-2">
            {activeFilterCount > 0 && (
              <Badge variant="secondary" className="mr-2 bg-sky-500/20 text-sky-400 border border-sky-500/30">
                {activeFilterCount} active
              </Badge>
            )}
            <Button variant="ghost" size="sm" onClick={onReset} className="hover:bg-white/5 text-slate-400">
              Reset
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6" onKeyDown={handleKeyDown}>
        {/* BHK Type */}
        <div>
          <Label className="text-base font-semibold mb-3 block">BHK Type</Label>
          <div className="space-y-2">
            {bhkOptions.map((bhk) => (
              <div key={bhk} className="flex items-center space-x-2">
                <Checkbox
                  id={bhk}
                  checked={filters.bhkTypes.includes(bhk)}
                  onCheckedChange={() => handleBhkToggle(bhk)}
                />
                <label htmlFor={bhk} className="text-sm cursor-pointer">
                  {bhk}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Rent Range */}
        <div>
          <Label className="text-base font-semibold mb-3 block">
            Rent Range: ₹{filters.rentRange[0].toLocaleString()} - ₹
            {filters.rentRange[1].toLocaleString()}
          </Label>
          <Slider
            min={5000}
            max={100000}
            step={5000}
            value={filters.rentRange}
            onValueChange={(value) =>
              onFilterChange({ ...filters, rentRange: value as [number, number] })
            }
            className="mb-2"
          />
          <div className="flex gap-2">
            <Input
              type="number"
              value={filters.rentRange[0]}
              onChange={(e) =>
                onFilterChange({
                  ...filters,
                  rentRange: [Number(e.target.value), filters.rentRange[1]],
                })
              }
              className="text-sm"
              placeholder="Min"
            />
            <Input
              type="number"
              value={filters.rentRange[1]}
              onChange={(e) =>
                onFilterChange({
                  ...filters,
                  rentRange: [filters.rentRange[0], Number(e.target.value)],
                })
              }
              className="text-sm"
              placeholder="Max"
            />
          </div>
        </div>

        {/* Deposit Range */}
        <div>
          <Label className="text-base font-semibold mb-3 block">
            Deposit Range: ₹{filters.depositRange[0].toLocaleString()} - ₹
            {filters.depositRange[1].toLocaleString()}
          </Label>
          <Slider
            min={0}
            max={200000}
            step={10000}
            value={filters.depositRange}
            onValueChange={(value) =>
              onFilterChange({ ...filters, depositRange: value as [number, number] })
            }
            className="mb-2"
          />
        </div>

        {/* Localities with Autocomplete */}
        <div>
          <Label className="text-base font-semibold mb-3 block">Localities</Label>
          <LocalityAutocomplete
            localities={availableLocalities}
            selectedLocalities={filters.localities}
            onLocalitiesChange={(newLocalities) => 
              onFilterChange({ ...filters, localities: newLocalities })
            }
          />
        </div>

        {/* Furnishing */}
        <div>
          <Label className="text-base font-semibold mb-3 block">Furnishing</Label>
          <div className="space-y-2">
            {furnishingOptions.map((furnishing) => (
              <div key={furnishing} className="flex items-center space-x-2">
                <Checkbox
                  id={furnishing}
                  checked={filters.furnishing.includes(furnishing)}
                  onCheckedChange={() => handleFurnishingToggle(furnishing)}
                />
                <label htmlFor={furnishing} className="text-sm cursor-pointer">
                  {furnishing}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Contact Type */}
        <div>
          <Label className="text-base font-semibold mb-3 block">Contact Type</Label>
          <div className="space-y-2">
            {contactOptions.map((contact) => (
              <div key={contact} className="flex items-center space-x-2">
                <Checkbox
                  id={contact}
                  checked={filters.contactType.includes(contact)}
                  onCheckedChange={() => handleContactToggle(contact)}
                />
                <label htmlFor={contact} className="text-sm cursor-pointer">
                  {contact}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Sort By */}
        <div>
          <Label className="text-base font-semibold mb-3 block">Sort By</Label>
          <Select
            value={filters.sortBy}
            onValueChange={(value) => onFilterChange({ ...filters, sortBy: value })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-white z-50">
              <SelectItem value="rent-asc">Rent: Low to High</SelectItem>
              <SelectItem value="rent-desc">Rent: High to Low</SelectItem>
              <SelectItem value="locality">Locality (A-Z)</SelectItem>
              <SelectItem value="bhk">BHK Type</SelectItem>
              <SelectItem value="deposit-asc">Deposit: Low to High</SelectItem>
              <SelectItem value="deposit-desc">Deposit: High to Low</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Search Button */}
        <div className="pt-4 border-t border-white/5">
          <Button
            onClick={onSearch}
            disabled={isSearching}
            className="w-full h-12 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold px-8 rounded-xl shadow-[0_0_20px_rgba(14,165,233,0.3)] hover:shadow-[0_0_30px_rgba(14,165,233,0.5)] transition-all font-[Space_Grotesk] tracking-wide"
            size="lg"
            aria-label="Search properties with current filters"
          >
            {isSearching ? (
              <>
                <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                INITIATING SCAN...
              </>
            ) : (
              <>
                <Search className="w-5 h-5 mr-3" />
                EXECUTE SEARCH
              </>
            )}
          </Button>
          <p className="text-xs text-slate-500 mt-3 text-center uppercase tracking-widest font-mono">
            Press Enter to search
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
