import { FilterState } from "@/components/Filters";

export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

export const validateFilters = (filters: FilterState, searchQuery?: string): ValidationResult => {
  const errors: ValidationError[] = [];

  // Validate rent range
  if (filters.rentRange[0] > filters.rentRange[1]) {
    errors.push({
      field: "rentRange",
      message: "Minimum rent cannot be greater than maximum rent",
    });
  }
  if (filters.rentRange[0] < 5000 || filters.rentRange[0] > 500000) {
    errors.push({
      field: "rentRange",
      message: "Rent must be between ₹5,000 and ₹5,00,000",
    });
  }
  if (filters.rentRange[1] < 5000 || filters.rentRange[1] > 500000) {
    errors.push({
      field: "rentRange",
      message: "Rent must be between ₹5,000 and ₹5,00,000",
    });
  }

  // Validate deposit range
  if (filters.depositRange[0] > filters.depositRange[1]) {
    errors.push({
      field: "depositRange",
      message: "Minimum deposit cannot be greater than maximum deposit",
    });
  }
  if (filters.depositRange[0] < 0) {
    errors.push({
      field: "depositRange",
      message: "Deposit cannot be negative",
    });
  }

  // Validate search query
  if (searchQuery && searchQuery.length > 100) {
    errors.push({
      field: "searchQuery",
      message: "Search query must be 100 characters or less",
    });
  }

  // Validate locality names
  filters.localities.forEach((locality, index) => {
    if (locality.length > 100) {
      errors.push({
        field: `locality_${index}`,
        message: `Locality name "${locality}" is too long (max 100 characters)`,
      });
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const getActiveFilterCount = (filters: FilterState, searchQuery?: string): number => {
  let count = 0;
  if (filters.bhkTypes.length > 0) count++;
  if (filters.rentRange[0] !== 5000 || filters.rentRange[1] !== 100000) count++;
  if (filters.depositRange[0] !== 0 || filters.depositRange[1] !== 200000) count++;
  if (filters.localities.length > 0) count++;
  if (filters.furnishing.length > 0) count++;
  if (filters.contactType.length > 0) count++;
  if (filters.sortBy !== "rent-asc") count++;
  if (searchQuery && searchQuery.trim().length > 0) count++;
  return count;
};


