import { useState, useEffect } from "react";
import { 
  Radar, 
  Search, 
  Activity, 
  ShieldAlert, 
  CheckCircle2, 
  TrendingUp, 
  Globe, 
  AlertTriangle,
  Zap,
  RefreshCw,
  Info,
  Layers,
  Cpu,
  Clock,
  Terminal
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "./lib/utils";

interface Trend {
  title: string;
  category: string;
  sentiment: number;
  toxicity: number;
  fakeNewsProbability: number;
  source: string;
  volume: number;
  spreadPattern: number[];
  description: string;
  coordinates: { x: number; y: number };
}

export default function App() {
  const [trends, setTrends] = useState<Trend[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTrend, setSelectedTrend] = useState<Trend | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  const fetchTrends = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/analyze-trends", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await response.json();
      setTrends(data);
      if (data.length > 0 && !selectedTrend) {
        setSelectedTrend(data[0]);
      }
    } catch (error) {
      console.error("Failed to fetch trends", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrends();
    const interval = setInterval(fetchTrends, 60000);
    const timeInterval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => {
      clearInterval(interval);
      clearInterval(timeInterval);
    };
  }, []);

  const avgSentiment = trends.length > 0 
    ? Math.round(trends.reduce((acc, t) => acc + t.sentiment, 0) / trends.length * 100) 
    : 0;

  return (
    <div className="h-screen w-full bg-[#020408] text-slate-300 font-sans overflow-hidden p-6 flex flex-col gap-6 selection:bg-brand-cyan/30">
      
      {/* Header Section */}
      <header className="flex justify-between items-center h-12 flex-shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-3 h-3 bg-brand-cyan rounded-full dot-pulse"></div>
          <h1 className="text-2xl font-black tracking-tighter uppercase italic neon-cyan">
            AI Trend Radar <span className="text-xs align-top opacity-50 ml-1">v2.4.0</span>
          </h1>
        </div>
        <div className="flex gap-8 text-[10px] uppercase tracking-widest font-bold">
          <div className="flex flex-col items-end">
            <span className="opacity-50">Processing Speed</span>
            <span className="text-brand-cyan">1.2 PB/sec</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="opacity-50">Global Sentiment</span>
            <span className={cn(avgSentiment > 50 ? "text-emerald-400" : "text-brand-pink")}>
              {avgSentiment > 50 ? "+" : ""}{avgSentiment - 50}% {avgSentiment > 50 ? "Bullish" : "Bearish"}
            </span>
          </div>
          <div className="flex flex-col items-end">
            <span className="opacity-50">Current Time</span>
            <span className="text-slate-100 font-mono">{currentTime.toLocaleTimeString('en-GB', { hour12: false })} GMT</span>
          </div>
          <button 
            onClick={fetchTrends}
            disabled={loading}
            className="flex flex-col items-end hover:text-brand-cyan transition-colors"
          >
            <span className="opacity-50">Sync Status</span>
            <span className="flex items-center gap-1">
              <RefreshCw className={cn("w-3 h-3", loading && "animate-spin")} />
              {loading ? "FETCHING" : "LIVE"}
            </span>
          </button>
        </div>
      </header>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-12 gap-6 flex-1 min-h-0 overflow-hidden">
        
        {/* Left Column: Realtime Feed */}
        <aside className="col-span-3 glass-panel rounded-xl flex flex-col p-4 overflow-hidden border-l-2 border-l-brand-cyan">
          <h2 className="text-xs font-bold uppercase tracking-widest mb-4 opacity-70 flex justify-between">
            Live Trends
            <span className="text-brand-cyan flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-brand-cyan rounded-full animate-ping" />
              Active Now
            </span>
          </h2>
          <div className="flex flex-col gap-3 overflow-y-auto flex-1 custom-scrollbar pr-2">
            {loading && trends.length === 0 ? (
              [1,2,3,4,5].map(i => <div key={i} className="h-20 bg-white/5 rounded-lg border border-white/5 animate-pulse" />)
            ) : (
              trends.map((trend) => (
                <button 
                  key={trend.title}
                  onClick={() => setSelectedTrend(trend)}
                  className={cn(
                    "p-3 bg-white/5 rounded-lg border transition-all text-left group",
                    selectedTrend?.title === trend.title 
                      ? "border-brand-cyan/40 bg-brand-cyan/5 shadow-[0_0_15px_rgba(0,242,255,0.05)]" 
                      : "border-white/5 hover:border-white/20 hover:bg-white/10"
                  )}
                >
                  <div className="text-[10px] text-brand-cyan font-mono mb-1 flex justify-between">
                    <span>#{trend.category.replace(/\s+/g, '')}</span>
                    {trend.toxicity > 0.4 && <ShieldAlert className="w-3 h-3 text-brand-pink" />}
                  </div>
                  <div className="text-sm font-medium leading-tight mb-2 group-hover:text-white transition-colors">{trend.title}</div>
                  <div className="flex justify-between text-[10px] uppercase opacity-50 font-bold tracking-tighter">
                    <span>Velocity: {trend.volume > 500000 ? "High" : "Medium"}</span>
                    <span>{(trend.volume / 1000000).toFixed(1)}M reach</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </aside>

        {/* Middle Column: Heatmap & Visualizer */}
        <main className="col-span-6 glass-panel rounded-xl p-0 relative overflow-hidden flex flex-col min-h-0">
          <div className="absolute inset-0 grid-bg opacity-20 pointer-events-none"></div>
          
          <div className="p-4 flex justify-between items-center bg-black/40 border-b border-white/5 relative z-10">
            <span className="text-xs font-bold uppercase tracking-tighter flex items-center gap-2">
              <Globe className="w-3 h-3 text-brand-cyan" />
              Geospatial Emotion Heatmap
            </span>
            <div className="flex gap-2">
              <div className="px-2 py-0.5 rounded-full bg-brand-cyan/20 text-[9px] border border-brand-cyan/50 text-brand-cyan font-bold">GLOBAL VIEW</div>
              <div className="px-2 py-0.5 rounded-full bg-white/10 text-[9px] border border-white/10 opacity-50 font-bold uppercase">Layer: Sentiment</div>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center relative p-8 cursor-crosshair">
            {/* Map Overlay Simulation */}
            <div className="w-full h-full opacity-20 border border-brand-cyan/20 rounded-lg overflow-hidden relative">
              <div className="absolute inset-0 opacity-10">
                 <div className="absolute top-1/2 left-0 w-full h-px bg-brand-cyan" />
                 <div className="absolute top-0 left-1/2 w-px h-full bg-brand-cyan" />
              </div>
            </div>

            <AnimatePresence>
              {trends.map((trend) => (
                <motion.button
                  key={trend.title}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  whileHover={{ scale: 1.5, zIndex: 20 }}
                  onClick={() => setSelectedTrend(trend)}
                  style={{
                    left: `${50 + trend.coordinates.x * 0.4}%`,
                    top: `${50 + trend.coordinates.y * 0.4}%`,
                  }}
                  className={cn(
                    "absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center transition-all",
                    trend.sentiment > 0.5 ? "bg-brand-cyan/20 border border-brand-cyan/50" : "bg-brand-pink/20 border border-brand-pink/50",
                    selectedTrend?.title === trend.title && "ring-2 ring-white ring-offset-4 ring-offset-[#020408] z-20"
                  )}
                >
                  <div className={cn(
                    "w-2 h-2 rounded-full",
                    trend.sentiment > 0.5 ? "bg-brand-cyan shadow-[0_0_10px_#00f2ff]" : "bg-brand-pink shadow-[0_0_10px_#ff0055]"
                  )} />
                  {selectedTrend?.title === trend.title && (
                    <div className="absolute inset-0 rounded-full animate-ping opacity-30 bg-current pointer-events-none" />
                  )}
                </motion.button>
              ))}
            </AnimatePresence>

            {/* Glowing background spots */}
            <div className="absolute w-48 h-48 bg-brand-cyan/10 blur-[100px] rounded-full top-1/4 left-1/4 pointer-events-none"></div>
            <div className="absolute w-32 h-32 bg-brand-pink/5 blur-[80px] rounded-full bottom-1/3 right-1/4 pointer-events-none"></div>
          </div>

          {/* Stats Bar */}
          <div className="h-28 p-4 grid grid-cols-4 gap-4 bg-black/40 border-t border-white/5 relative z-10 overflow-hidden">
            <StatColumn label="Peak Intensity" value={loading ? "---" : "98.4"} unit="ghz" color="text-brand-cyan" />
            <StatColumn label="Source Density" value={loading ? "---" : trends.length.toString()} unit="m/sec" color="text-white" />
            <StatColumn label="Spread Factor" value={loading ? "---" : "x1.82"} unit="" color="text-brand-cyan" />
            <StatColumn label="Network Latency" value={loading ? "---" : "14"} unit="ms" color="text-emerald-400" />
          </div>
        </main>

        {/* Right Column: Safety & Analysis */}
        <aside className="col-span-3 flex flex-col gap-6 overflow-hidden">
          
          {/* Score Panel */}
          <section className="glass-panel rounded-xl p-4 flex flex-col gap-5 border-t-2 border-t-brand-pink">
             <h3 className="text-xs font-bold uppercase tracking-widest opacity-70">Security Protocol Alpha</h3>
             
             <ScoreBar 
                label="Toxic Score" 
                value={selectedTrend?.toxicity || 0} 
                color="bg-brand-pink" 
                glow="shadow-[0_0_8px_#ff0055]" 
                textColor="text-brand-pink"
             />
             
             <ScoreBar 
                label="Fake-News Prob." 
                value={selectedTrend?.fakeNewsProbability || 0} 
                color="bg-brand-amber" 
                glow="shadow-[0_0_8px_#ffaa00]" 
                textColor="text-brand-amber"
             />

             <div className="bg-white/5 p-3 rounded-lg border border-white/5 mt-2">
                <div className="flex items-center gap-2 mb-2">
                  <ShieldAlert className="w-4 h-4 text-brand-pink" />
                  <span className="text-[10px] font-bold uppercase text-white tracking-widest">Risk Assessment</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-tight italic">
                  {selectedTrend 
                    ? selectedTrend.toxicity > 0.4 ? "High volatility detected. Potential polarization vector observed." : "Signal integrity verified. Normal propagation patterns."
                    : "Awaiting signal input..."}
                </p>
             </div>
          </section>

          {/* Detailed Analysis / Spread */}
          <section className="glass-panel rounded-xl p-4 flex-1 flex flex-col min-h-0 overflow-hidden">
            <h3 className="text-xs font-bold uppercase tracking-widest mb-4 opacity-70 flex items-center justify-between">
              Propagation Graph
              <Activity className="w-3 h-3 text-brand-cyan" />
            </h3>
            
            <div className="flex-1 min-h-[120px] mb-6">
              {selectedTrend && (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={selectedTrend.spreadPattern.map((v, i) => ({ t: i, v }))}>
                    <defs>
                      <linearGradient id="glow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00f2ff" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#00f2ff" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <Area 
                      type="monotone" 
                      dataKey="v" 
                      stroke="#00f2ff" 
                      fill="url(#glow)" 
                      strokeWidth={2} 
                      isAnimationActive={true}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>

            <h3 className="text-xs font-bold uppercase tracking-widest mb-4 opacity-70">Major Influence Nodes</h3>
            <div className="space-y-4 overflow-y-auto custom-scrollbar pr-2 flex-1">
              <NodeItem icon="X" label="Central Node: Twitter" magnitude="Extreme" color="border-brand-cyan/30 bg-brand-cyan/10" />
              <NodeItem icon="R" label="Cluster: Reddit" magnitude="Critical" color="border-brand-pink/30 bg-brand-pink/10" />
              <NodeItem icon="AI" label="Oracle: Gemini Engine" magnitude="Deep" color="border-brand-amber/30 bg-brand-amber/10" />
              <NodeItem icon="B" label="Relay: Bloomberg" magnitude="High" color="border-white/10 bg-white/5" />
            </div>
          </section>

        </aside>
      </div>

      {/* Bottom Ticker */}
      <footer className="h-10 glass-panel rounded-lg flex items-center px-4 gap-4 border-t border-t-brand-cyan/50 flex-shrink-0">
        <div className="text-[10px] font-black uppercase text-brand-cyan border-r border-white/20 pr-4 flex items-center gap-2">
          <Terminal className="w-3 h-3" />
          System Logs
        </div>
        <div className="text-[10px] font-mono whitespace-nowrap overflow-hidden italic text-slate-400">
          <motion.div
            animate={{ x: [0, -1000] }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
            className="flex gap-12"
          >
            {[1, 2].map(i => (
              <span key={i}>
                [{currentTime.toLocaleTimeString()}] INCOMING SIGNAL: NODE_ID:004859 -- DATA INTEGRITY VERIFIED ... 
                [{currentTime.toLocaleTimeString()}] TREND DETECTED: {selectedTrend?.title || "SCANNING"} ACCELERATING ... 
                [{currentTime.toLocaleTimeString()}] SENTIMENT SHIFT: EMOTION_HEATMAP NORMALIZING ... 
                [{currentTime.toLocaleTimeString()}] ALERT: FAKE NEWS PROBABILITY RISING IN REGION: ASIA_PACIFIC ...
              </span>
            ))}
          </motion.div>
        </div>
      </footer>
    </div>
  );
}

function StatColumn({ label, value, unit, color }: { label: string; value: string; unit: string; color: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[9px] uppercase opacity-50 font-bold tracking-widest">{label}</span>
      <span className={cn("text-xl font-mono", color)}>
        {value}
        <span className="text-xs font-sans opacity-50 ml-1 italic">{unit}</span>
      </span>
    </div>
  );
}

function ScoreBar({ label, value, color, glow, textColor }: { label: string; value: number; color: string; glow: string; textColor: string }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-1.5">
        <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">{label}</span>
        <span className={cn("text-xs font-mono font-bold", textColor)}>{Math.round(value * 100)}%</span>
      </div>
      <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${value * 100}%` }}
          className={cn("h-full", color, glow)} 
        />
      </div>
    </div>
  );
}

function NodeItem({ icon, label, magnitude, color }: { icon: string; label: string; magnitude: string; color: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className={cn("w-8 h-8 rounded-full flex items-center justify-center font-bold text-[10px] border", color)}>
        {icon}
      </div>
      <div className="flex-1">
        <div className="text-[10px] font-bold uppercase text-slate-200 tracking-tight">{label}</div>
        <div className="text-[9px] opacity-50 italic uppercase tracking-widest">Magnitude: {magnitude}</div>
      </div>
    </div>
  );
}
