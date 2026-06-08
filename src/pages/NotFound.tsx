import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Radar, AlertTriangle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: Recon failed for intercept vector", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0a0a0c] text-[#e2e8f0] font-[Inter] overflow-hidden relative selection:bg-blue-500/30">
      
      {/* Background Mesh */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-40 mix-blend-screen" 
           style={{
             background: `
               radial-gradient(circle at 50% 50%, rgba(239, 68, 68, 0.15) 0%, transparent 40%),
               radial-gradient(circle at 10% 20%, rgba(14, 165, 233, 0.05) 0%, transparent 50%)
             `
           }} 
      />

      <div className="relative z-10 text-center max-w-lg mx-auto p-12 bg-[#121215] border border-white/5 rounded-2xl shadow-[0_0_50px_rgba(239,68,68,0.05)] flex flex-col items-center">
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-red-500/20 blur-2xl rounded-full" />
          <AlertTriangle className="w-24 h-24 text-red-500 relative z-10 opacity-90" />
        </div>
        
        <h1 className="mb-2 text-7xl font-[Space_Grotesk] font-bold text-white tracking-widest leading-none">404</h1>
        
        <p className="mb-8 text-sm text-slate-400 font-mono uppercase tracking-widest">
          Terminal Intercept Failed
          <br/>
          <span className="text-red-400/80 text-xs mt-2 block">Sector "{location.pathname}" Not Found</span>
        </p>

        <Link to="/">
          <Button className="bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold px-8 rounded-xl shadow-[0_0_20px_rgba(14,165,233,0.3)] transition-all font-[Space_Grotesk] tracking-wide h-12">
            <ArrowLeft className="w-4 h-4 mr-2" />
            RETURN TO RADAR
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
