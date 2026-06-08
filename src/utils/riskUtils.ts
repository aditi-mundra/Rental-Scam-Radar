/**
 * Utility functions for risk score visualization and color coding
 */

export interface RiskLevel {
  level: 'Low' | 'Medium' | 'High' | 'Severe';
  color: string;
  bgColor: string;
  borderColor: string;
  icon: string;
}

/**
 * Get risk level and color based on score (0-100)
 */
export function getRiskLevel(score: number): RiskLevel {
  if (score >= 75) {
    return {
      level: 'Severe',
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-600',
      icon: '🚨'
    };
  } else if (score >= 50) {
    return {
      level: 'High',
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-600',
      icon: '⚠️'
    };
  } else if (score >= 30) {
    return {
      level: 'Medium',
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-600',
      icon: '⚡'
    };
  } else {
    return {
      level: 'Low',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-600',
      icon: '✅'
    };
  }
}

/**
 * Get Tailwind color classes for risk score
 */
export function getRiskColorClasses(score: number): {
  card: string;
  border: string;
  badge: string;
  text: string;
} {
  const risk = getRiskLevel(score);
  
  let badgeClasses = '';
  switch(risk.level) {
    case 'Severe':
      badgeClasses = 'bg-red-100/80 text-red-700 hover:bg-red-100';
      break;
    case 'High':
      badgeClasses = 'bg-orange-100/80 text-orange-700 hover:bg-orange-100';
      break;
    case 'Medium':
      badgeClasses = 'bg-yellow-100/80 text-yellow-700 hover:bg-yellow-100';
      break;
    default:
      badgeClasses = 'bg-green-100/80 text-green-700 hover:bg-green-100';
  }
  
  return {
    card: risk.bgColor,
    border: risk.borderColor,
    badge: `${badgeClasses} ${risk.borderColor}`,
    text: risk.color
  };
}

/**
 * Get risk level description
 */
export function getRiskDescription(level: string): string {
  switch (level) {
    case 'Severe':
      return 'Critical warning - likely scam';
    case 'High':
      return 'Multiple red flags detected';
    case 'Medium':
      return 'Some concerns - verify details';
    case 'Low':
      return 'Looks reasonable';
    default:
      return 'Unknown risk level';
  }
}

