import { Property } from '@/data/properties';

export interface ScamAnalysis {
  riskScore: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  redFlags: string[];
  marketComparison: {
    averageRent: number;
    medianRent: number;
    deviationPercentage: number;
    percentile: number;
  };
  similarProperties: Property[];
  recommendation: string;
}

const average = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;
const median = (arr: number[]) => {
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};
const standardDeviation = (arr: number[]) => {
  const avg = average(arr);
  const squareDiffs = arr.map(value => Math.pow(value - avg, 2));
  return Math.sqrt(average(squareDiffs));
};

export const calculateScamRisk = (
  property: Property,
  allProperties: Property[]
): ScamAnalysis => {
  let riskScore = 0;
  const redFlags: string[] = [];

  // Filter similar properties (same BHK and locality)
  const similarProps = allProperties.filter(
    (p) => p.bhk === property.bhk && p.locality === property.locality && p.id !== property.id
  );

  let marketComparison = {
    averageRent: 0,
    medianRent: 0,
    deviationPercentage: 0,
    percentile: 0,
  };

  if (similarProps.length >= 3) {
    const rents = similarProps.map((p) => p.rent);
    const avgRent = average(rents);
    const medianRent = median(rents);
    const stdDev = standardDeviation(rents);

    marketComparison = {
      averageRent: avgRent,
      medianRent: medianRent,
      deviationPercentage: ((avgRent - property.rent) / avgRent) * 100,
      percentile: (rents.filter((r) => r > property.rent).length / rents.length) * 100,
    };

    // Check if rent is significantly below average
    if (property.rent < avgRent - 2 * stdDev) {
      riskScore += 40;
      redFlags.push('Rent is significantly below market average (>2 standard deviations)');
    }

    // Check percentage deviation
    if (marketComparison.deviationPercentage > 30) {
      riskScore += 30;
      redFlags.push(
        `${marketComparison.deviationPercentage.toFixed(0)}% cheaper than average for ${property.bhk} in ${property.locality}`
      );
    }

    // Check if property is cheaper than 90% of similar properties
    if (marketComparison.percentile > 90) {
      riskScore += 20;
      redFlags.push(
        `This property is cheaper than ${marketComparison.percentile.toFixed(0)}% of similar listings`
      );
    }

    // Check if rent is less than 50% of median
    if (property.rent < medianRent * 0.5) {
      riskScore += 25;
      redFlags.push('Rent is less than 50% of median rent for similar properties');
    }
  } else {
    // Not enough data for comparison
    riskScore += 10;
    redFlags.push('Insufficient data for accurate comparison (fewer than 3 similar properties)');
  }

  // Check deposit ratio
  const depositRatio = property.deposit / property.rent;
  if (depositRatio < 0.5) {
    riskScore += 20;
    redFlags.push('Unusually low deposit (less than 0.5x monthly rent) - potential security risk');
  } else if (depositRatio > 4) {
    riskScore += 15;
    redFlags.push('Unusually high deposit (more than 4x monthly rent)');
  }

  // Check for missing information
  if (!property.area || property.area === 'Not Specified') {
    riskScore += 15;
    redFlags.push('Missing area information - incomplete listing');
  }

  // Contact type check
  if (property.contact_type === 'Broker' && redFlags.length > 0) {
    riskScore += 10;
    redFlags.push('Broker listing with other red flags - verify credentials');
  }

  // Check if rent is extremely low for any property
  if (property.rent < 10000) {
    riskScore += 15;
    redFlags.push('Extremely low rent for any property in Pune - highly suspicious');
  }

  // Cap risk score at 100
  riskScore = Math.min(riskScore, 100);

  // Determine risk level
  let riskLevel: 'Low' | 'Medium' | 'High';
  if (riskScore >= 60) {
    riskLevel = 'High';
  } else if (riskScore >= 30) {
    riskLevel = 'Medium';
  } else {
    riskLevel = 'Low';
  }

  // Generate recommendation
  let recommendation: string;
  if (riskLevel === 'High') {
    recommendation =
      '⚠️ Proceed with extreme caution! This listing shows multiple red flags. Verify all details thoroughly before making any payment.';
  } else if (riskLevel === 'Medium') {
    recommendation =
      '⚡ Verify details carefully. Some aspects of this listing appear unusual. Contact the owner directly and visit the property.';
  } else {
    recommendation =
      '✅ Looks reasonable. This property appears to be fairly priced, but always verify details in person.';
  }

  // Get up to 5 similar properties for comparison
  const similarForComparison = similarProps
    .sort((a, b) => Math.abs(a.rent - property.rent) - Math.abs(b.rent - property.rent))
    .slice(0, 5);

  return {
    riskScore,
    riskLevel,
    redFlags: redFlags.length > 0 ? redFlags : ['No significant red flags detected'],
    marketComparison,
    similarProperties: similarForComparison,
    recommendation,
  };
};
