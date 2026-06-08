import { Building2, Search, Shield, TrendingUp, MapPin, Sparkles } from "lucide-react";
import { Button } from "./ui/button";
import { motion } from "framer-motion";

interface HeroProps {
  onSearch: (query: string) => void;
  onPropertyTypeChange: (type: string) => void;
}

export const Hero = ({ onSearch, onPropertyTypeChange }: HeroProps) => {
  return (
    <div className="relative min-h-[700px] flex items-center justify-center px-4 py-20 overflow-hidden">
      {/* Animated Gradient Background */}
      <div className="absolute inset-0 gradient-animated opacity-95" />

      {/* Dot Pattern Overlay */}
      <div className="absolute inset-0 dot-pattern opacity-30" />

      {/* Floating Decorative Elements */}
      <motion.div
        className="absolute top-20 left-10 w-72 h-72 bg-white/10 rounded-full blur-3xl"
        animate={{
          y: [0, 30, 0],
          x: [0, 20, 0],
          scale: [1, 1.1, 1]
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"
        animate={{
          y: [0, -40, 0],
          x: [0, -30, 0],
          scale: [1, 1.15, 1]
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-1/2 left-1/4 w-64 h-64 bg-blue-400/10 rounded-full blur-3xl"
        animate={{
          y: [0, 50, 0],
          scale: [1, 0.9, 1]
        }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Main Content */}
      <div className="relative z-10 max-w-6xl mx-auto text-center">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 mb-8 px-5 py-2.5 bg-white/15 backdrop-blur-md rounded-full border border-white/20 shadow-lg"
        >
          <Sparkles className="w-4 h-4 text-yellow-300" />
          <span className="text-white/90 text-sm font-medium">AI-Powered Scam Detection</span>
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
        </motion.div>

        {/* Main Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight tracking-tight"
        >
          Find Your Perfect
          <br />
          <span className="relative">
            <span className="relative z-10">Rental Home</span>
            <motion.span
              className="absolute -inset-2 bg-white/10 rounded-lg -z-0"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.6 }}
            />
          </span>
          <span className="text-white/80"> Safely</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-lg md:text-xl text-white/80 mb-12 max-w-2xl mx-auto leading-relaxed"
        >
          Intelligent rental analysis across <span className="text-white font-semibold">MagicBricks</span>,
          <span className="text-white font-semibold"> 99acres</span>,
          <span className="text-white font-semibold"> Housing.com</span> & more.
          Detect scams before they cost you.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="flex flex-wrap justify-center gap-4 mb-16"
        >
          <a href="#quick-check">
            <Button
              size="lg"
              className="h-14 px-8 bg-white hover:bg-white/90 text-primary font-semibold rounded-2xl shadow-xl hover:shadow-2xl transition-all hover:-translate-y-0.5"
            >
              <Shield className="w-5 h-5 mr-2" />
              Scan for Scams
            </Button>
          </a>
          <a href="/search">
            <Button
              size="lg"
              variant="outline"
              className="h-14 px-8 bg-white/10 hover:bg-white/20 text-white border-white/30 hover:border-white/50 font-semibold rounded-2xl backdrop-blur-sm transition-all hover:-translate-y-0.5"
            >
              <Search className="w-5 h-5 mr-2" />
              Browse Properties
            </Button>
          </a>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto"
        >
          <StatCard
            icon={<Building2 className="w-5 h-5" />}
            value="5+"
            label="Data Sources"
            delay={0}
          />
          <StatCard
            icon={<MapPin className="w-5 h-5" />}
            value="1000+"
            label="Properties"
            delay={0.1}
          />
          <StatCard
            icon={<Shield className="w-5 h-5" />}
            value="15+"
            label="Scam Signals"
            delay={0.2}
          />
          <StatCard
            icon={<TrendingUp className="w-5 h-5" />}
            value="Real-time"
            label="Market Data"
            delay={0.3}
          />
        </motion.div>

        {/* Trust Indicators */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.7 }}
          className="mt-12 flex flex-wrap justify-center gap-6 text-white/60 text-sm"
        >
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-400 rounded-full" />
            <span>Live Data Sync</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-blue-400 rounded-full" />
            <span>ML-Powered Analysis</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-purple-400 rounded-full" />
            <span>Cross-Platform Comparison</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

// Stat Card Component
const StatCard = ({
  icon,
  value,
  label,
  delay = 0
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
  delay?: number;
}) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.5, delay: 0.5 + delay }}
    className="glass-card p-4 md:p-5 text-center group hover:scale-105 transition-transform cursor-default"
  >
    <div className="flex justify-center mb-2">
      <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white group-hover:scale-110 transition-transform">
        {icon}
      </div>
    </div>
    <div className="text-2xl md:text-3xl font-bold text-white mb-1">{value}</div>
    <div className="text-white/70 text-sm">{label}</div>
  </motion.div>
);
