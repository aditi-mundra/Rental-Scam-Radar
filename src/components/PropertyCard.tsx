import { Property } from "@/data/properties";
import { Card, CardContent, CardFooter } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
  MapPin,
  Home,
  IndianRupee,
  Maximize2,
  User,
  Shield,
  AlertTriangle,
  ShieldCheck,
  ShieldOff,
  OctagonAlert,
  ExternalLink,
  Sparkles
} from "lucide-react";
import { getRiskLevel, getRiskColorClasses } from "@/utils/riskUtils";
import { motion } from "framer-motion";

interface PropertyCardProps {
  property: Property;
  onCheckScam: (property: Property) => void;
}

// Source badge configuration
const SOURCE_CONFIG: Record<string, { label: string; className: string; color: string }> = {
  magicbricks: {
    label: "MagicBricks",
    className: "source-badge magicbricks",
    color: "bg-red-500"
  },
  "99acres": {
    label: "99acres",
    className: "source-badge acres99",
    color: "bg-green-500"
  },
  housing: {
    label: "Housing.com",
    className: "source-badge housing",
    color: "bg-orange-500"
  },
  nobroker: {
    label: "NoBroker",
    className: "source-badge nobroker",
    color: "bg-blue-500"
  },
  commonfloor: {
    label: "CommonFloor",
    className: "source-badge commonfloor",
    color: "bg-purple-500"
  },
  live: {
    label: "Live",
    className: "bg-gray-100 text-gray-700",
    color: "bg-gray-500"
  },
  sample: {
    label: "Sample",
    className: "bg-slate-100 text-slate-600",
    color: "bg-slate-400"
  },
  dataset: {
    label: "Dataset",
    className: "bg-indigo-100 text-indigo-700",
    color: "bg-indigo-500"
  }
};

export const PropertyCard = ({ property, onCheckScam }: PropertyCardProps) => {
  const hasRiskScore = property.precomputed_scam_score !== null && property.precomputed_scam_score !== undefined;
  const riskScore = hasRiskScore ? Math.max(0, Math.min(100, property.precomputed_scam_score)) : null;
  const riskLevel = riskScore !== null ? getRiskLevel(riskScore) : null;

  const source = property.source || 'live';
  const sourceConfig = SOURCE_CONFIG[source] || SOURCE_CONFIG.live;

  // Risk color mapping
  const getRiskStyles = () => {
    if (!hasRiskScore || riskScore === null) {
      return {
        borderColor: 'border-gray-200 dark:border-gray-700',
        bgColor: 'bg-gray-50/50 dark:bg-gray-800/50',
        gaugeClass: 'risk-gauge-low',
        iconColor: 'text-gray-400'
      };
    }

    if (riskScore >= 85) {
      return {
        borderColor: 'border-red-300 dark:border-red-800',
        bgColor: 'bg-red-50/50 dark:bg-red-950/20',
        gaugeClass: 'risk-gauge-severe',
        iconColor: 'text-red-500'
      };
    } else if (riskScore >= 60) {
      return {
        borderColor: 'border-orange-300 dark:border-orange-800',
        bgColor: 'bg-orange-50/50 dark:bg-orange-950/20',
        gaugeClass: 'risk-gauge-high',
        iconColor: 'text-orange-500'
      };
    } else if (riskScore >= 30) {
      return {
        borderColor: 'border-yellow-300 dark:border-yellow-800',
        bgColor: 'bg-yellow-50/50 dark:bg-yellow-950/20',
        gaugeClass: 'risk-gauge-medium',
        iconColor: 'text-yellow-500'
      };
    }

    return {
      borderColor: 'border-green-300 dark:border-green-800',
      bgColor: 'bg-green-50/50 dark:bg-green-950/20',
      gaugeClass: 'risk-gauge-low',
      iconColor: 'text-green-500'
    };
  };

  const styles = getRiskStyles();

  const getRiskIcon = () => {
    if (!riskLevel) return <Shield className="w-4 h-4" />;

    switch (riskLevel.level) {
      case 'Severe':
        return <OctagonAlert className="w-4 h-4" />;
      case 'High':
        return <AlertTriangle className="w-4 h-4" />;
      case 'Medium':
        return <ShieldOff className="w-4 h-4" />;
      default:
        return <ShieldCheck className="w-4 h-4" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -4 }}
      className="h-full"
    >
      <Card
        className={`group overflow-hidden transition-all duration-300 border-2 ${styles.borderColor} hover:shadow-[0_0_20px_rgba(14,165,233,0.15)] bg-[#121215] border-white/5 h-full relative`}
      >
        {/* Neon Glow undercard */}
        <div className={`absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-${styles.iconColor.split('-')[1]}-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10`} />

        {/* Image/Placeholder Area */}
        <div className={`relative h-32 ${styles.bgColor} flex items-center justify-center overflow-hidden bg-[#0a0a0c]`}>
          <div className="absolute inset-0 bg-white/[0.02]" />

          {/* Property Icon */}
          <Home className={`w-12 h-12 ${styles.iconColor} opacity-20 group-hover:scale-110 transition-transform duration-300`} />

          {/* Source Badge - Top Left */}
          <div className="absolute top-3 left-3 z-10">
            <Badge className={`${sourceConfig.className} gap-1.5 bg-black/40 border border-white/10 backdrop-blur-md text-xs`}>
              <span className={`w-1.5 h-1.5 rounded-full ${sourceConfig.color}`} />
              <span className="text-white/80">{sourceConfig.label}</span>
            </Badge>
          </div>

          {/* Risk Score Badge - Top Right */}
          {hasRiskScore && riskLevel && (
            <div className="absolute top-3 right-3 z-10">
              <Badge
                variant={riskLevel.level === 'Low' ? 'default' : 'destructive'}
                className={`gap-1.5 py-1 px-2.5 shadow-md border ${
                  riskLevel.level === 'Low' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                  riskLevel.level === 'Medium' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400' :
                  riskLevel.level === 'High' ? 'bg-orange-500/10 border-orange-500/20 text-orange-400' :
                  'bg-red-500/10 border-red-500/20 text-red-400'
                }`}
              >
                {getRiskIcon()}
                <span className="font-mono">{riskScore}</span>
              </Badge>
            </div>
          )}
        </div>

        <CardContent className="p-5 flex-1 flex flex-col justify-between">
          <div className="space-y-4">
            {/* Title and BHK */}
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-[Space_Grotesk] font-bold text-lg text-white line-clamp-2 group-hover:text-primary transition-colors tracking-tight">
                {property.title}
              </h3>
              <Badge variant="secondary" className="shrink-0 font-mono text-xs bg-white/5 text-slate-300 border border-white/10">
                {property.bhk}
              </Badge>
            </div>

            {/* Property Details */}
            <div className="space-y-2 text-xs font-[Inter] mb-4">
              <div className="flex items-center gap-2.5 text-slate-400">
                <MapPin className="w-3.5 h-3.5 shrink-0 text-sky-400" />
                <span className="truncate">{property.locality}</span>
              </div>

              <div className="flex items-center gap-2.5 text-slate-400">
                <Maximize2 className="w-3.5 h-3.5 shrink-0 text-indigo-400" />
                <span>{property.area}</span>
              </div>

              <div className="flex items-center gap-2.5 text-slate-400">
                <User className="w-3.5 h-3.5 shrink-0 text-purple-400" />
                <span>{property.contact_type}</span>
              </div>
            </div>
          </div>

          <div className="mt-4">
            {/* Price Section */}
            <div className="pt-4 border-t border-white/5">
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-[10px] uppercase font-[Inter] tracking-[0.2em] text-slate-500 mb-1">Monthly Rent</div>
                  <div className="flex items-center gap-1 text-2xl font-[Space_Grotesk] font-bold text-sky-400 font-mono">
                    <IndianRupee className="w-4 h-4" />
                    <span>{property.rent.toLocaleString()}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] uppercase font-[Inter] tracking-[0.2em] text-slate-500 mb-1">Deposit</div>
                  <div className="flex items-center justify-end gap-0.5 text-sm font-mono text-slate-400">
                    <IndianRupee className="w-3 h-3" />
                    {property.deposit.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Furnishing Badge */}
            <div className="mt-4 flex items-center gap-2 flex-wrap">
              <Badge variant="outline" className="text-[10px] uppercase font-mono tracking-wider border-white/10 text-slate-400">
                {property.furnishing}
              </Badge>
              {hasRiskScore && riskLevel && (
                <Badge
                  variant="outline"
                  className={`text-[10px] uppercase font-mono tracking-wider ${
                      riskLevel.level === 'Low' ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/5' :
                      riskLevel.level === 'Medium' ? 'border-yellow-500/30 text-yellow-400 bg-yellow-500/5' :
                      riskLevel.level === 'High' ? 'border-orange-500/30 text-orange-400 bg-orange-500/5' :
                      'border-red-500/30 text-red-400 bg-red-500/5'
                    }`}
                >
                  {riskLevel.level} Risk
                </Badge>
              )}
            </div>
          </div>
        </CardContent>

        <CardFooter className="p-5 pt-0 mt-auto">
          <Button
            onClick={() => onCheckScam(property)}
            className="w-full gap-2 bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/20 shadow-[0_0_15px_rgba(14,165,233,0.15)] rounded-full h-11 transition-all duration-300 font-[Space_Grotesk]"
          >
            <Sparkles className="w-4 h-4" />
            Analyze Property
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
};
