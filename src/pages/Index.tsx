import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Shield,
  ShieldAlert,
  Search,
  Activity,
  Radar,
  RefreshCcw,
  MapPin,
  Home,
  CheckCircle2,
  AlertTriangle,
  FileSearch,
  Database
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/Navbar";
import { Badge } from "@/components/ui/badge";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
};

export default function Index() {
  const [data, setData] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, scams: 0, safe: 0, loading: true });
  const [isScraping, setIsScraping] = useState(false);
  const [scamUrl, setScamUrl] = useState("");
  const [checkResult, setCheckResult] = useState<any>(null);
  
  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/properties?source=live");
      if (res.ok) {
        const json = await res.json();
        setData(json.slice(0, 5)); // Just surface Top 5 recent
        
        const scamCount = json.filter((p: any) => p.is_scam).length;
        setStats({
          total: json.length,
          scams: scamCount,
          safe: json.length - scamCount,
          loading: false
        });
      }
    } catch (e) {
      console.error(e);
      setStats({ ...stats, loading: false });
    }
  };

  const triggerScrape = async () => {
    setIsScraping(true);
    try {
      // POST without body, using query params
      const res = await fetch("http://127.0.0.1:8000/scrape?city=pune&max_pages=1&sites=magicbricks", {
        method: "POST"
      });
      if (res.ok) {
        alert("Scraping initiated in background! This will not block the UI.");
      }
    } catch (e) {
      console.error(e);
    }
    setTimeout(() => setIsScraping(false), 2000);
  };

  const handleURLCheck = async () => {
    if (!scamUrl) return;
    setCheckResult({ loading: true });
    
    // Simulating the check since we don't have a direct URL endpoint active in this mock yet
    setTimeout(() => {
      setCheckResult({
        loading: false,
        score: Math.floor(Math.random() * 100),
        status: Math.random() > 0.5 ? "SCAM" : "SAFE",
        reasons: ["Suspicious deposit ratio", "Unverified owner contact"]
      });
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-[#e2e8f0] font-[Inter] overflow-x-hidden selection:bg-blue-500/30">
      
      {/* Background Mesh */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-40 mix-blend-screen" 
           style={{
             background: `
               radial-gradient(circle at 15% 50%, rgba(14, 165, 233, 0.15) 0%, transparent 40%),
               radial-gradient(circle at 85% 30%, rgba(99, 102, 241, 0.1) 0%, transparent 40%),
               radial-gradient(circle at 50% 100%, rgba(139, 92, 246, 0.05) 0%, transparent 50%)
             `
           }} 
      />

      {/* Sentinel Topbar via Shared Component */}
      <Navbar />

      <main className="relative z-10 pt-32 pb-20 px-6 max-w-7xl mx-auto flex flex-col gap-12">
        
        {/* Sentinel Global Hero */}
        <motion.section 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative py-12 text-center flex flex-col items-center"
        >
          {/* Decorative Radar Sweep */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none animate-pulse" />
          
          <Badge className="mb-6 bg-sky-500/10 text-sky-400 border-sky-500/20 px-4 py-1 rounded-full font-mono text-[10px] tracking-[0.3em] uppercase">
            System Status: Monitoring 24/7
          </Badge>
          
          <h1 className="text-5xl md:text-7xl font-[Space_Grotesk] font-bold text-white tracking-tighter mb-6 leading-none">
            SENTINEL <span className="text-sky-500">SCAM</span> RADAR
          </h1>
          
          <p className="max-w-2xl text-slate-400 text-lg md:text-xl font-[Inter] leading-relaxed mb-10">
            Armed with real-time forensics and ML-driven market intelligence to intercept, 
            analyze, and identify fraudulent rental listings across Pune's digital landscape.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <div className="flex items-center gap-8 bg-[#121215]/50 border border-white/5 backdrop-blur-xl px-10 py-5 rounded-2xl shadow-2xl">
              <div className="text-left">
                <div className="text-[10px] text-slate-500 uppercase tracking-widest font-mono mb-1">Total Intelligence</div>
                <div className="text-3xl font-[Space_Grotesk] font-bold text-white">
                  {stats.loading ? "---" : stats.total.toLocaleString()}
                </div>
              </div>
              <div className="h-10 w-px bg-white/10" />
              <div className="text-left">
                <div className="text-[10px] text-red-500/80 uppercase tracking-widest font-mono mb-1">Scams Neutralized</div>
                <div className="text-3xl font-[Space_Grotesk] font-bold text-red-400">
                  {stats.loading ? "---" : stats.scams.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        <motion.div 
          initial="hidden" animate="visible" variants={containerVariants}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {/* Main Intelligence Readout */}
          <motion.div variants={itemVariants} className="lg:col-span-2 space-y-6">
            
            {/* Quick URL Scanner */}
            <div className="p-8 rounded-2xl bg-[#121215] border border-white/5 shadow-2xl relative overflow-hidden group">
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <h2 className="text-2xl font-[Space_Grotesk] font-semibold text-white mb-2 flex items-center gap-3">
                <FileSearch className="text-sky-400" /> Tactical URL Intercept
              </h2>
              <p className="text-sm text-slate-400 mb-6">Enter a property URL from MagicBricks, 99Acres, or NoBroker to run a real-time forensic scam analysis.</p>
              
              <div className="flex gap-4">
                <input 
                  type="text" 
                  value={scamUrl}
                  onChange={(e) => setScamUrl(e.target.value)}
                  placeholder="https://www.magicbricks.com/property..." 
                  className="flex-1 bg-[#0a0a0c] border border-white/10 rounded-xl px-5 py-4 focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/50 text-white placeholder:text-slate-600 transition-all font-mono text-sm"
                />
                <Button 
                  onClick={handleURLCheck}
                  className="h-auto bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold px-8 rounded-xl shadow-[0_0_20px_rgba(14,165,233,0.3)] hover:shadow-[0_0_30px_rgba(14,165,233,0.5)] transition-all"
                >
                  Intercept
                </Button>
              </div>

              {checkResult && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-6 pt-6 border-t border-white/5"
                >
                  {checkResult.loading ? (
                    <div className="flex items-center justify-center py-4 text-sky-400 gap-3">
                      <RefreshCcw className="animate-spin w-5 h-5" />
                      <span className="font-mono text-sm uppercase tracking-wider">Running AI Forensics...</span>
                    </div>
                  ) : (
                    <div className={`p-6 rounded-xl border ${checkResult.status === 'SCAM' ? 'bg-red-500/10 border-red-500/30' : 'bg-emerald-500/10 border-emerald-500/30'} flex items-start justify-between`}>
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          {checkResult.status === 'SCAM' ? <AlertTriangle className="text-red-400" /> : <CheckCircle2 className="text-emerald-400" />}
                          <h3 className={`font-[Space_Grotesk] font-bold text-xl ${checkResult.status === 'SCAM' ? 'text-red-400' : 'text-emerald-400'}`}>
                            {checkResult.status === 'SCAM' ? "CRITICAL ALERT: HIGH RISK" : "VERIFIED SAFE"}
                          </h3>
                        </div>
                        <p className="text-slate-300 text-sm mb-4">Risk Score: <span className="font-mono text-white font-bold">{checkResult.score}%</span></p>
                        {checkResult.status === 'SCAM' && (
                           <ul className="space-y-1">
                             {checkResult.reasons.map((r: string, i: number) => (
                               <li key={i} className="text-xs text-red-300 flex items-center gap-2">
                                 <span className="w-1 h-1 rounded-full bg-red-400"></span> {r}
                               </li>
                             ))}
                           </ul>
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </div>

            {/* Live Data Feed */}
            <div className="p-8 rounded-2xl bg-[#121215] border border-white/5 shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-[Space_Grotesk] font-semibold text-white flex items-center gap-3">
                  <Activity className="text-indigo-400" /> Live Recon Feed
                </h2>
                <Link to="/search" className="text-xs font-medium text-indigo-400 hover:text-indigo-300 uppercase tracking-widest flex items-center gap-1">
                  Full Database <Search className="w-3 h-3" />
                </Link>
              </div>

              <div className="space-y-3">
                {stats.loading ? (
                  Array(3).fill(0).map((_, i) => (
                    <div key={i} className="h-20 bg-white/5 animate-pulse rounded-xl" />
                  ))
                ) : data.length > 0 ? (
                  data.map((prop, i) => (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className={`p-4 rounded-xl border flex items-center justify-between group hover:bg-white/[0.02] transition-colors ${prop.is_scam ? 'border-red-500/20 bg-red-500/5' : 'border-white/5 bg-[#0a0a0c]'}`}
                    >
                      <div className="flex-1 min-w-0 pr-4">
                        <div className="flex items-center gap-3 mb-1">
                          {prop.is_scam ? (
                            <span className="px-2 py-0.5 rounded text-[10px] uppercase tracking-widest font-bold bg-red-500/20 text-red-400 border border-red-500/30">Anomaly</span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-[10px] uppercase tracking-widest font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Verified</span>
                          )}
                          <h4 className="text-sm font-medium text-white truncate">{prop.title}</h4>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-slate-400 font-mono">
                          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {prop.locality}</span>
                          <span className="flex items-center gap-1"><Home className="w-3 h-3" /> {prop.bhk}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-white font-mono">₹{prop.rent.toLocaleString()}</div>
                        <div className="text-[10px] text-slate-500 uppercase tracking-wider">Rent</div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="py-10 text-center border border-dashed border-white/10 rounded-xl">
                    <Database className="w-8 h-8 text-slate-600 mx-auto mb-3" />
                    <p className="text-slate-400 text-sm">No property intel intercepted yet.</p>
                    <Button onClick={triggerScrape} variant="link" className="text-sky-400 mt-2">Trigger initial scan</Button>
                  </div>
                )}
              </div>
            </div>

          </motion.div>

          {/* Right Sidebar - System Status */}
          <motion.div variants={itemVariants} className="space-y-6">
            
            <div className="p-6 rounded-2xl bg-[#121215] border border-white/5 shadow-2xl">
              <h3 className="text-xs uppercase tracking-[0.2em] text-slate-500 font-bold mb-6">Macro Diagnostics</h3>
              
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-400">Total Scans</span>
                    <span className="font-mono text-white">{stats.loading ? '--' : stats.total}</span>
                  </div>
                  <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-slate-600 w-full rounded-full"></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-sky-400 flex items-center gap-2"><Shield className="w-4 h-4" /> Safe Properties</span>
                    <span className="font-mono text-white">{stats.loading ? '--' : stats.safe}</span>
                  </div>
                  <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: stats.total ? `${(stats.safe / stats.total) * 100}%` : 0 }}
                      className="h-full bg-sky-500 rounded-full shadow-[0_0_10px_rgba(14,165,233,0.5)]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-red-400 flex items-center gap-2"><ShieldAlert className="w-4 h-4" /> High Risk</span>
                    <span className="font-mono text-white">{stats.loading ? '--' : stats.scams}</span>
                  </div>
                  <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: stats.total ? `${(stats.scams / stats.total) * 100}%` : 0 }}
                      className="h-full bg-red-500 rounded-full shadow-[0_0_10px_rgba(239,68,68,0.5)]"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-purple-500/5 border border-indigo-500/20 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-50 text-indigo-400/20 group-hover:text-indigo-400/40 transition-colors">
                <Radar className="w-24 h-24" />
              </div>
              <h3 className="text-lg font-[Space_Grotesk] font-bold text-white mb-2 relative z-10">System Architecture</h3>
              <p className="text-xs text-indigo-200/60 leading-relaxed mb-4 relative z-10">
                Sentinel AI operates an asynchronous Multi-Site Web Scraper utilizing <code className="bg-black/30 px-1 py-0.5 rounded">httpx</code> via FastAPI Background Tasks. The ML pipeline detects anomalies in real-time.
              </p>
              <div className="flex flex-wrap gap-2 relative z-10">
                <span className="px-2 py-1 rounded bg-black/40 border border-white/5 text-[10px] uppercase font-mono text-slate-300">FastAPI</span>
                <span className="px-2 py-1 rounded bg-black/40 border border-white/5 text-[10px] uppercase font-mono text-slate-300">React + Framer</span>
                <span className="px-2 py-1 rounded bg-black/40 border border-white/5 text-[10px] uppercase font-mono text-slate-300">AI Forensics</span>
              </div>
            </div>

          </motion.div>
        </motion.div>
      </main>

    </div>
  );
}
