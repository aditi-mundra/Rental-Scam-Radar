import { Property } from "@/data/properties";
import { ScamAnalysisResponse } from "@/lib/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Badge } from "./ui/badge";
import { AlertTriangle, CheckCircle, AlertCircle, TrendingDown, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Separator } from "./ui/separator";

interface ScamAnalysisModalProps {
  property: Property | null;
  analysis: ScamAnalysisResponse | null;
  open: boolean;
  onClose: () => void;
}

export const ScamAnalysisModal = ({
  property,
  analysis,
  open,
  onClose,
}: ScamAnalysisModalProps) => {
  if (!property || !analysis) return null;

  const getRiskColor = (level: string) => {
    switch (level) {
      case "High":
        return "bg-red-500/10 border-red-500/30 text-red-400";
      case "Medium":
        return "bg-yellow-500/10 border-yellow-500/30 text-yellow-400";
      case "Low":
        return "bg-emerald-500/10 border-emerald-500/30 text-emerald-400";
      default:
        return "bg-slate-800/50 border-white/10 text-slate-300";
    }
  };

  const getRiskIcon = (level: string) => {
    switch (level) {
      case "High":
        return <AlertTriangle className="w-8 h-8 opacity-80" />;
      case "Medium":
        return <AlertCircle className="w-8 h-8 opacity-80" />;
      case "Low":
        return <CheckCircle className="w-8 h-8 opacity-80" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-[#0a0a0c] border border-white/10 text-slate-300 font-[Inter] shadow-[0_0_50px_rgba(0,0,0,0.8)]">
        <DialogHeader className="mb-4 text-left">
          <DialogTitle className="text-3xl font-[Space_Grotesk] font-bold text-white uppercase tracking-tight">
            Scam Analysis Report
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-sm mt-1">
            {property.title}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Risk Score */}
          <Card className={`border shadow-2xl ${getRiskColor(analysis.risk_level)}`}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  {getRiskIcon(analysis.risk_level)}
                  <div>
                    <div className="text-[10px] uppercase tracking-widest opacity-80 font-mono mb-1">Risk Level</div>
                    <div className="text-4xl font-[Space_Grotesk] font-bold tracking-tight">{analysis.risk_level}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] uppercase tracking-widest opacity-80 font-mono mb-1">Risk Score</div>
                  <div className="text-5xl font-[Space_Grotesk] font-bold tracking-tight">{analysis.risk_score}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recommendation */}
          <Card className="bg-[#121215] border-white/5 shadow-xl">
            <CardHeader className="pb-3 border-b border-white/5">
              <CardTitle className="text-xs uppercase tracking-widest text-slate-500 font-bold">Tactical Recommendation</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <p className="text-slate-300 leading-relaxed text-sm">{analysis.recommendation}</p>
            </CardContent>
          </Card>

          {/* Market Comparison */}
          {analysis.market_comparison.average_rent > 0 && (
            <Card className="bg-[#121215] border-white/5 shadow-xl">
              <CardHeader className="pb-3 border-b border-white/5">
                <CardTitle className="text-xs uppercase tracking-widest text-slate-500 font-bold">Market Intelligence Comparison</CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <div className="text-[10px] uppercase tracking-widest text-slate-500 font-mono">Average Market Rent</div>
                    <div className="text-2xl font-[Space_Grotesk] font-bold text-slate-200 font-mono">
                      ₹{analysis.market_comparison.average_rent.toLocaleString()}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-[10px] uppercase tracking-widest text-slate-500 font-mono">Median Market Rent</div>
                    <div className="text-2xl font-[Space_Grotesk] font-bold text-slate-200 font-mono">
                      ₹{analysis.market_comparison.median_rent.toLocaleString()}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-[10px] uppercase tracking-widest text-sky-500/80 font-mono">Target Property Rent</div>
                    <div className="text-3xl font-[Space_Grotesk] font-bold text-sky-400 font-mono">
                      ₹{property.rent.toLocaleString()}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-[10px] uppercase tracking-widest text-slate-500 font-mono">Price Percentile</div>
                    <div className="flex items-center gap-2">
                      {analysis.market_comparison.percentile > 70 ? (
                        <TrendingDown className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <TrendingUp className="w-5 h-5 text-red-400" />
                      )}
                      <span className="text-3xl font-[Space_Grotesk] font-bold text-white font-mono">
                        {analysis.market_comparison.percentile.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                </div>
                <div className="bg-black/40 border border-white/5 p-5 rounded-xl flex justify-between items-center">
                  <div className="text-[10px] uppercase tracking-widest text-slate-500 font-mono">Deviation from Market Average</div>
                  <div
                    className={`text-2xl font-[Space_Grotesk] font-bold font-mono ${
                      analysis.market_comparison.deviation_percentage > 0
                        ? "text-emerald-400"
                        : "text-red-400"
                    }`}
                  >
                    {analysis.market_comparison.deviation_percentage > 0 ? "+" : ""}
                    {analysis.market_comparison.deviation_percentage.toFixed(1)}%
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Red Flags */}
          {analysis.red_flags.length > 0 && (
            <Card className="bg-[#121215] border-red-500/20 shadow-[0_0_20px_rgba(239,68,68,0.05)]">
              <CardHeader className="pb-3 border-b border-red-500/10">
                <CardTitle className="text-xs uppercase tracking-widest text-red-500/80 font-bold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" /> Detected Anomalies
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <ul className="space-y-3">
                  {analysis.red_flags.map((flag, index) => (
                    <li key={index} className="flex items-start gap-3 bg-red-500/5 border border-red-500/10 p-3 rounded-lg">
                      <div className="w-2 h-2 bg-red-500 rounded-full mt-1.5 shrink-0 shadow-[0_0_8px_rgba(239,68,68,0.8)]"></div>
                      <span className="text-sm text-red-200/80">{flag}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

        </div>
      </DialogContent>
    </Dialog>
  );
};
