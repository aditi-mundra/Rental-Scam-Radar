import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "./ui/button";
import {
    RefreshCw,
    Search,
    Shield,
    Menu,
    X,
    Radar
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { apiService } from "@/lib/api";

interface NavbarProps {
    onScrapeComplete?: () => void;
}

export const Navbar = ({ onScrapeComplete }: NavbarProps) => {
    const [scraping, setScraping] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const location = useLocation();
    const { toast } = useToast();

    const handleScrape = async () => {
        try {
            setScraping(true);
            toast({
                title: "🔄 Multi-Site Scraping Started",
                description: "Fetching data from MagicBricks, 99acres...",
            });

            const result = await apiService.triggerScrape("pune", 2, true);

            toast({
                title: result.using_existing ? "📋 Using Cached Data" : "✅ Scraping Complete",
                description: `Found ${result.total_properties} properties${result.properties_by_source
                        ? ` from ${Object.keys(result.properties_by_source).length} sources`
                        : ''
                    }`,
            });

            onScrapeComplete?.();
        } catch (error: any) {
            console.error("Scraping error:", error);
            toast({
                title: "❌ Scraping Failed",
                description: error.response?.data?.detail || error.message || "An error occurred",
                variant: "destructive",
            });
        } finally {
            setScraping(false);
        }
    };

    const isActive = (path: string) => location.pathname === path;

    return (
        <header className="fixed top-0 left-0 right-0 z-50 px-6 py-4 border-b border-white/5 bg-[#0a0a0c]/80 backdrop-blur-xl">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
                
                {/* Logo */}
                <Link to="/" className="flex items-center gap-3">
                    <div className="relative">
                        <Shield className="w-8 h-8 text-sky-400" />
                        <div className="absolute inset-0 bg-sky-400 blur-lg opacity-40"></div>
                    </div>
                    <div>
                        <h1 className="text-xl font-bold font-[Space_Grotesk] tracking-tight text-white leading-none">SENTINEL</h1>
                        <p className="text-[10px] uppercase tracking-[0.2em] text-sky-400/80 mt-0.5 font-[Inter]">Scam Radar Active</p>
                    </div>
                </Link>

                {/* Desktop Navigation */}
                <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
                    <Link to="/search" className={`flex items-center gap-2 transition-colors flex items-center gap-2 font-[Inter] ${isActive('/search') ? 'text-sky-400' : 'text-white/70 hover:text-white'}`}>
                        <Search className="w-4 h-4" /> Global Database
                    </Link>
                    
                    <Button 
                        onClick={handleScrape} 
                        disabled={scraping} 
                        className="bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/20 shadow-[0_0_15px_rgba(14,165,233,0.15)] rounded-full px-6 transition-all duration-300 font-[Space_Grotesk]"
                    >
                        {scraping ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Radar className="w-4 h-4 mr-2" />}
                        {scraping ? 'SCANNING...' : 'TRIGGER INTEL SCAN'}
                    </Button>
                </nav>

                {/* Mobile Menu Toggle */}
                <div className="md:hidden flex items-center">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="w-10 h-10 rounded-xl text-slate-400 hover:text-white"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    >
                        {mobileMenuOpen ? (
                            <X className="w-6 h-6" />
                        ) : (
                            <Menu className="w-6 h-6" />
                        )}
                    </Button>
                </div>
            </div>

            {/* Mobile Navigation Menu */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="md:hidden border-t border-white/5 py-4 mt-4 bg-[#0a0a0c]"
                    >
                        <div className="flex flex-col gap-4">
                            <Link
                                to="/search"
                                onClick={() => setMobileMenuOpen(false)}
                                className={`flex items-center gap-3 px-4 py-2 font-[Inter] ${isActive('/search') ? 'text-sky-400' : 'text-slate-300'}`}
                            >
                                <Search className="w-5 h-5" />
                                <span>Global Database</span>
                            </Link>

                            <Button 
                                onClick={() => {
                                    handleScrape();
                                    setMobileMenuOpen(false);
                                }} 
                                disabled={scraping} 
                                className="w-full bg-sky-500/10 text-sky-400 border border-sky-500/20 rounded-full h-12 mt-2 font-[Space_Grotesk]"
                            >
                                {scraping ? <RefreshCw className="w-5 h-5 mr-3 animate-spin" /> : <Radar className="w-5 h-5 mr-3" />}
                                {scraping ? 'SCANNING...' : 'TRIGGER INTEL SCAN'}
                            </Button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
};
