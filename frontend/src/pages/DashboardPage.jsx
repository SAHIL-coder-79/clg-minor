import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart, Line, BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell
} from 'recharts';
import { Activity, Target, ShieldAlert, Clock, TrendingUp, Sparkles } from 'lucide-react';
import { fetchDashboardData } from '../services/api';

/**
 * DashboardPage — Premium Analytics Interface.
 * Features staggered Framer Motion entrances, animated counters, and Recharts data visualizations.
 */

/* ─── Animated Counter Hook ────────────────────────────────── */
function useCounter(target, duration = 1500) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const counted = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !counted.current) {
          counted.current = true;
          let start = 0;
          const step = target / (duration / 16);
          const timer = setInterval(() => {
            start += step;
            if (start >= target) {
              setCount(target);
              clearInterval(timer);
            } else {
              setCount(start);
            }
          }, 16);
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, duration]);

  return { count, ref };
}

/* ─── Animated Counter Component ───────────────────────────── */
function AnimatedStat({ value, suffix = '', decimals = 1, label, icon: Icon, iconColor, iconBg, tag }) {
  const { count, ref } = useCounter(value);
  return (
    <motion.div ref={ref} variants={itemVariants} className="glass-card p-8 md:p-10 group">
      <div className="flex items-center justify-between mb-6 md:mb-8">
        <div className={`p-4 md:p-5 rounded-3xl ${iconBg} shadow-2xl group-hover:scale-110 transition-all duration-500`}>
          <Icon size={28} className={iconColor} />
        </div>
        <span className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 italic">{tag}</span>
      </div>
      <div className="text-5xl md:text-6xl font-black text-white mb-3 md:mb-4 leading-none tracking-tighter">
        {count.toFixed(decimals)}<span className="text-2xl md:text-3xl text-slate-500 font-medium ml-1">{suffix}</span>
      </div>
      <h3 className="text-slate-400 font-bold text-xs md:text-sm uppercase tracking-widest">{label}</h3>
    </motion.div>
  );
}

/* ─── Animation Presets ────────────────────────────────────── */
const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.2 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.19, 1, 0.22, 1] } }
};

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [warning, setWarning] = useState(null);

  const MOCK_DATA = {
    is_mock: true,
    average_score: 72.1,
    latest_score: 84.1,
    growth_trend: {
      labels: ['01/04', '05/04'],
      scores: [60, 84.1]
    },
    all_predictions: [
      { id: 2, user_id: 'demo', date: '2026-04-05T11:20:00Z', probability: 0.89, readiness_score: 84.1, cgpa: 8.2, tech_skills: 8, certifications: 2, internships: 2, comm_skills: 8, projects: 3, hackathon: 1, leadership: 1, workshops: 3, apt_skills: 8, backlogs: 0, coding_score: 75 },
      { id: 1, user_id: 'demo', date: '2026-04-01T10:00:00Z', probability: 0.6, readiness_score: 60, cgpa: 7.2, tech_skills: 5, certifications: 1, internships: 0, comm_skills: 6, projects: 1, hackathon: 0, leadership: 0, workshops: 1, apt_skills: 5, backlogs: 0, coding_score: 40 },
    ]
  };

  useEffect(() => {
    const fetchWithRetry = async (retries = 3, delay = 1500) => {
      for (let attempt = 1; attempt <= retries; attempt++) {
        try {
          const dashboardData = await fetchDashboardData("guest_user_alpha");
          
          if (!dashboardData.all_predictions || dashboardData.all_predictions.length === 0) {
            setData({
              ...MOCK_DATA,
              average_score: dashboardData.average_score || MOCK_DATA.average_score,
              latest_score: dashboardData.latest_score || MOCK_DATA.latest_score,
            });
            setWarning("No prediction history yet. Showing demo data — run a prediction first!");
          } else {
            setData({
              ...dashboardData,
              all_predictions: [...dashboardData.all_predictions].reverse()
            });
          }
          setLoading(false);
          return;
        } catch (err) {
          console.warn(`Dashboard fetch attempt ${attempt}/${retries} failed:`, err.message);
          if (attempt < retries) {
            await new Promise(r => setTimeout(r, delay));
          }
        }
      }
      console.error("All dashboard fetch attempts failed. Using mock data.");
      setData(MOCK_DATA);
      setWarning("Backend unavailable — showing demo data. Start the backend server and refresh.");
      setLoading(false);
    };
    fetchWithRetry();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full"
        />
      </div>
    );
  }

  const latestPrediction = data.all_predictions[0];
  const readinessProb = latestPrediction.probability || latestPrediction.readiness_score / 100;
  
  const riskLevel = readinessProb < 0.5 ? 'High Risk' : readinessProb < 0.75 ? 'Moderate' : 'Low Risk';
  const riskColorClass = readinessProb < 0.5 ? 'text-rose-400 bg-rose-400/10 border-rose-400/20' : readinessProb < 0.75 ? 'text-amber-400 bg-amber-400/10 border-amber-400/20' : 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';

  const lineChartData = data.growth_trend.labels.map((lbl, idx) => ({
    name: lbl,
    score: data.growth_trend.scores[idx]
  }));

  const radarData = [
    { subject: 'CGPA', A: (latestPrediction.cgpa / 10) * 100, B: 85, fullMark: 100 },
    { subject: 'Skills', A: latestPrediction.tech_skills * 10, B: 90, fullMark: 100 },
    { subject: 'Projects', A: Math.min((latestPrediction.projects / 5) * 100, 100), B: 60, fullMark: 100 },
    { subject: 'Internships', A: Math.min((latestPrediction.internships / 3) * 100, 100), B: 66, fullMark: 100 },
    { subject: 'Comms', A: (latestPrediction.comm_skills / 10) * 100, B: 80, fullMark: 100 },
  ];

  const barChartData = [
    { feature: 'CGPA', score: parseFloat(((latestPrediction.cgpa / 10) * 100).toFixed(1)) },
    { feature: 'Skills', score: latestPrediction.tech_skills * 10 },
    { feature: 'Projects', score: Math.min((latestPrediction.projects / 5) * 100, 100) },
    { feature: 'Internships', score: Math.min((latestPrediction.internships / 3) * 100, 100) },
    { feature: 'Comms', score: parseFloat(((latestPrediction.comm_skills / 10) * 100).toFixed(1)) },
  ];

  return (
    <div className="container mx-auto px-4 md:px-8 py-12 md:py-16 max-w-7xl">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1, ease: [0.19, 1, 0.22, 1] }}
        className="mb-12 md:mb-16"
      >
        <div className="glass-pill mb-6 inline-flex items-center gap-2 px-6 py-2">
          <Sparkles size={14} className="text-accent" />
          <span className="text-[10px] font-black tracking-[0.2em]">Analytics Dashboard</span>
        </div>
        <h1 className="text-4xl md:text-5xl lg:text-7xl font-black text-white mb-4 md:mb-6 tracking-tighter">
          Placement <span className="text-gradient-primary">Insights</span>
        </h1>
        <p className="text-base md:text-xl text-slate-400 max-w-2xl font-medium">
          Track your placement readiness evolution and identify critical skill gaps with our AI-driven analytics engine.
        </p>
      </motion.div>

      {/* Warning Banner */}
      {warning && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-between gap-3 font-bold text-sm"
        >
          <div className="flex items-center gap-3">
            <ShieldAlert size={18} />
            <span>{warning}</span>
          </div>
          <button 
            onClick={() => setWarning(null)}
            className="text-amber-400/60 hover:text-amber-400 transition-colors text-lg leading-none px-2 flex-shrink-0"
          >
            ×
          </button>
        </motion.div>
      )}

      {/* ─── Stat Cards ────────────────────────────────────── */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8 mb-10 md:mb-12"
      >
        <AnimatedStat
          value={latestPrediction.probability * 100}
          suffix="%"
          label="Placement Probability"
          icon={Target}
          iconColor="text-primary"
          iconBg="bg-primary/10"
          tag="Predictive AI"
        />
        <AnimatedStat
          value={data.latest_score}
          suffix="/100"
          label="Readiness Index"
          icon={Activity}
          iconColor="text-accent"
          iconBg="bg-accent/10"
          tag="Live Performance"
        />
        <motion.div variants={itemVariants} className={`glass-card p-8 md:p-10 group border-b-8 ${riskLevel === 'High Risk' ? 'border-b-rose-500/50' : riskLevel === 'Moderate' ? 'border-b-amber-500/50' : 'border-b-emerald-500/50'}`}>
          <div className="flex items-center justify-between mb-6 md:mb-8">
            <div className={`p-4 md:p-5 rounded-3xl group-hover:scale-110 transition-all duration-500 shadow-2xl ${riskColorClass}`}>
              <ShieldAlert size={28} />
            </div>
            <span className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 italic">Safety Audit</span>
          </div>
          <div className={`text-4xl md:text-5xl font-black mb-3 md:mb-4 leading-none tracking-tighter ${riskLevel === 'High Risk' ? 'text-rose-400' : riskLevel === 'Moderate' ? 'text-amber-400' : 'text-emerald-400'}`}>
            {riskLevel}
          </div>
          <h3 className="text-slate-400 font-bold text-xs md:text-sm uppercase tracking-widest">Current Status</h3>
        </motion.div>
      </motion.div>

      {/* ─── Charts Row 1: Trend + Radar ───────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 mb-10 md:mb-12">
        <motion.div variants={itemVariants} initial="hidden" whileInView="show" viewport={{ once: true }} className="glass-card p-8 md:p-10">
          <div className="flex items-center justify-between mb-8 md:mb-10">
            <h3 className="text-xl md:text-2xl font-black text-white tracking-tight flex items-center gap-3 md:gap-4">
              <TrendingUp className="text-primary" size={24} />
              Readiness Trend
            </h3>
          </div>
          <div className="h-64 md:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" vertical={false} />
                <XAxis dataKey="name" stroke="#475569" fontSize={11} fontWeight="700" tickLine={false} axisLine={false} dy={15} />
                <YAxis stroke="#475569" fontSize={11} fontWeight="700" tickLine={false} axisLine={false} domain={['auto', 'auto']} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1.5rem', backdropFilter: 'blur(16px)', padding: '1.5rem' }}
                  itemStyle={{ color: '#818cf8', fontWeight: '900', fontSize: '1.25rem' }}
                  labelStyle={{ color: '#94a3b8', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="score" 
                  stroke="var(--primary)" 
                  strokeWidth={4}
                  dot={{ r: 6, strokeWidth: 0, fill: 'var(--primary)' }} 
                  activeDot={{ r: 9, strokeWidth: 4, stroke: 'rgba(129, 140, 248, 0.2)', fill: 'var(--primary)' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} initial="hidden" whileInView="show" viewport={{ once: true }} className="glass-card p-8 md:p-10 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl md:text-2xl font-black text-white tracking-tight flex items-center gap-3 md:gap-4">
              <Target className="text-accent" size={24} />
              Skills Spider
            </h3>
          </div>
          <div className="flex-1 min-h-[280px] md:min-h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.05)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11, fontWeight: 900, letterSpacing: '0.05em' }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                   name="Ideal Placement Profile"
                   dataKey="B"
                   stroke="rgba(129, 140, 248, 0.4)"
                   fill="rgba(129, 140, 248, 0.1)"
                   fillOpacity={0.5}
                />
                <Radar
                   name="Your Profile"
                   dataKey="A"
                   stroke="var(--accent)"
                   fill="var(--accent)"
                   fillOpacity={0.6}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1.5rem', backdropFilter: 'blur(16px)' }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* ─── Charts Row 2: Bar Chart + Prediction Log ───── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <motion.div variants={itemVariants} initial="hidden" whileInView="show" viewport={{ once: true }} className="glass-card p-8 md:p-10 lg:col-span-1">
          <div className="flex items-center justify-between mb-8 md:mb-10">
            <h3 className="text-xl md:text-2xl font-black text-white tracking-tight flex items-center gap-3 md:gap-4">
              <Activity className="text-primary" size={24} />
              Attribute Score
            </h3>
          </div>
          <div className="h-64 md:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barChartData} layout="vertical" margin={{ left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="feature" type="category" stroke="#64748b" fontSize={11} fontWeight="900" tickLine={false} axisLine={false} width={85} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1.25rem' }}
                />
                <Bar dataKey="score" radius={[0, 4, 4, 0]} barSize={24}>
                  {barChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? 'var(--primary)' : 'var(--accent)'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} initial="hidden" whileInView="show" viewport={{ once: true }} className="glass-card overflow-hidden lg:col-span-2 flex flex-col">
          <div className="p-8 md:p-10 pb-4">
            <h3 className="text-xl md:text-2xl font-black text-white tracking-tight flex items-center gap-3 md:gap-4">
              <Clock className="text-accent" size={24} />
              Prediction Log
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[500px]">
              <thead>
                <tr className="border-y border-white/5 bg-white/[0.02] text-slate-500 text-[10px] uppercase tracking-[0.2em] font-black">
                  <th className="px-6 md:px-10 py-5 md:py-6">Timestamp</th>
                  <th className="px-6 md:px-10 py-5 md:py-6 text-center">Score</th>
                  <th className="px-6 md:px-10 py-5 md:py-6 text-center">Probability</th>
                  <th className="px-6 md:px-10 py-5 md:py-6 text-center">GPA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.all_predictions.map((p, idx) => (
                  <tr key={p.id || idx} className="hover:bg-white/[0.03] transition-colors group">
                    <td className="px-6 md:px-10 py-6 md:py-8">
                      <div className="flex flex-col">
                        <span className="text-white font-black mb-1 group-hover:text-primary transition-colors text-sm">
                          {new Date(p.date).toLocaleDateString(undefined, { 
                            month: 'short', day: 'numeric', year: 'numeric'
                          })}
                        </span>
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                          {new Date(p.date).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 md:px-10 py-6 md:py-8 text-center">
                      <span className="px-3 md:px-4 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-400 font-black text-xs border border-emerald-500/20">
                        {p.readiness_score?.toFixed(1) || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 md:px-10 py-6 md:py-8 text-center font-black text-base md:text-lg text-slate-300">
                      {((p.probability || 0) * 100).toFixed(0)}%
                    </td>
                    <td className="px-6 md:px-10 py-6 md:py-8 text-center text-slate-400 font-bold">
                      {p.cgpa?.toFixed(2) || 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data.all_predictions.length === 0 && (
              <div className="p-16 md:p-20 text-center text-slate-600 font-bold uppercase tracking-[0.3em] italic">No analytical history found.</div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
