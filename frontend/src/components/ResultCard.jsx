import React from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';
import { ShieldCheck, Target, Zap, AlertCircle, BookOpen, Briefcase, Award, TrendingUp } from 'lucide-react';

/**
 * ResultCard — Sophisticated analysis presentation.
 * Displays probability, readiness, risk level, and AI recommendations.
 */
export default function ResultCard({ result }) {
  if (!result) return null;

  const isPlaced = result.prediction === 'Placed';
  const percentage = Math.round(result.placement_probability * 100);
  const readiness = Math.round(result.readiness_score);
  
  // Custom tooltips for Recharts
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-card p-4 border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-2xl rounded-2xl">
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-2 px-1">Feature Impact</p>
          <div className="flex items-center gap-3">
             <div className="w-1.5 h-1.5 rounded-full bg-primary shadow-2xl shadow-primary/50" />
             <p className="text-lg font-black text-white tracking-tight">
               {payload[0].payload.fullFeature || payload[0].payload.name}
             </p>
          </div>
          <p className="text-2xl font-black text-primary mt-2">
            {payload[0].value}%
          </p>
        </div>
      );
    }
    return null;
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 40 },
    show: { 
      opacity: 1, 
      y: 0,
      transition: { 
        staggerChildren: 0.1,
        duration: 1,
        ease: [0.19, 1, 0.22, 1]
      } 
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.19, 1, 0.22, 1] } }
  };

  // Prepare data for XAI Chart
  const featureData = result.feature_contributions.slice(0, 5).map(item => ({
    name: item.feature.length > 12 ? item.feature.substring(0, 10) + '...' : item.feature,
    fullFeature: item.feature,
    Impact: Math.abs(item.contribution)
  }));

  const { risk_assessment, recommendations } = result;

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      {/* 1. Primary Metrics Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Score Card */}
        <motion.div variants={itemVariants} className="lg:col-span-8 glass-card p-10 relative overflow-hidden group">
          <div className={`absolute top-0 right-0 w-80 h-80 blur-[150px] opacity-20 pointer-events-none transition-colors duration-1000 ${isPlaced ? 'bg-primary' : 'bg-rose-500'}`} />
          
          <div className="flex flex-col md:flex-row items-center gap-14 relative z-10">
            {/* Probability Ring */}
            <div className="relative w-56 h-56 flex-shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="8" />
                <motion.circle
                  cx="60" cy="60" r="54" fill="none"
                  strokeWidth="8"
                  strokeLinecap="round"
                  initial={{ strokeDasharray: "0 339" }}
                  animate={{ strokeDasharray: `${percentage * 3.39} 339` }}
                  transition={{ duration: 2, ease: [0.19, 1, 0.22, 1], delay: 0.5 }}
                  className={isPlaced ? "stroke-primary" : "stroke-rose-500"}
                  style={{ filter: "drop-shadow(0 0 8px currentColor)" }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-6xl font-black text-white tracking-tighter">{percentage}%</span>
                <span className="text-[10px] font-black tracking-[0.3em] text-slate-500 uppercase mt-4">AI Probability</span>
              </div>
            </div>

            <div className="flex-1 text-center md:text-left">
              <div className="glass-pill mb-8 inline-flex border-white/5 py-1.5 px-4">
                <ShieldCheck size={14} className="text-primary mr-2" />
                <span className="text-[10px] font-black tracking-[0.2em] uppercase">Machine Learning Verified</span>
              </div>
              <h3 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-6 tracking-tighter leading-none">
                Placement <span className={isPlaced ? "text-primary" : "text-rose-500"}>{result.prediction}</span>
              </h3>
              
              <div className="space-y-8">
                <div>
                  <div className="flex justify-between items-end mb-4">
                    <span className="text-[10px] font-black text-slate-500 tracking-[0.3em] uppercase">Industry Readiness Score</span>
                    <span className="text-3xl font-black text-white tracking-tighter">{readiness}/100</span>
                  </div>
                  <div className="h-2 w-full bg-white/[0.03] rounded-full overflow-hidden border border-white/5 p-[1px]">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${readiness}%` }}
                      transition={{ duration: 1.5, ease: [0.19, 1, 0.22, 1], delay: 1 }}
                      className={`h-full rounded-full bg-gradient-to-r shadow-2xl ${isPlaced ? "from-primary to-accent" : "from-rose-600 to-orange-500"}`}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Risk Assessment Card */}
        <motion.div 
          variants={itemVariants} 
          className={`lg:col-span-4 glass-card p-10 border-b-8 ${
            risk_assessment.risk_level === 'Low Risk' ? 'border-b-emerald-500/50' : 
            risk_assessment.risk_level === 'Moderate' ? 'border-b-amber-500/50' : 'border-b-rose-500/50'
          }`}
        >
          <h4 className="text-[10px] font-black tracking-[0.3em] text-slate-500 uppercase mb-10 flex items-center gap-3">
            <AlertCircle size={16} />
            Safety Audit
          </h4>
          
          <div className="mb-10">
            <div className={`text-4xl md:text-5xl font-black mb-3 tracking-tighter ${
              risk_assessment.risk_level === 'Low Risk' ? 'text-emerald-400' : 
              risk_assessment.risk_level === 'Moderate' ? 'text-amber-400' : 'text-rose-400'
            }`}>
              {risk_assessment.risk_level}
            </div>
            <p className="text-sm font-medium text-slate-400 leading-relaxed uppercase tracking-wide">
              Synthesized from active profile trends & market volatility.
            </p>
          </div>

          <div className="space-y-4">
            {risk_assessment.risk_factors.map((factor, i) => (
              <div key={i} className="flex items-start gap-4 p-5 rounded-3xl bg-white/[0.03] border border-white/5 text-[11px] font-bold text-slate-300 leading-relaxed">
                <span className={risk_assessment.risk_level === 'Low Risk' ? "text-emerald-500 mt-0.5" : "text-rose-500 mt-0.5"}>•</span>
                {factor}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* 2. AI Recommendations Hallway */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Skills */}
        <motion.div variants={itemVariants} className="glass-card p-8 group overflow-hidden">
          <div className="p-5 rounded-3xl bg-primary/10 text-primary w-fit mb-8 group-hover:scale-110 transition-all duration-500 shadow-2xl shadow-primary/10">
            <Award size={28} />
          </div>
          <h4 className="text-2xl font-black text-white mb-8 tracking-tight">Skill Upgrades</h4>
          <div className="space-y-5">
            {recommendations.skills.map((skill, i) => (
              <div key={i} className="p-5 rounded-3xl bg-white/[0.02] border border-white/5 hover:border-primary/30 transition-all duration-300">
                <div className="text-[10px] font-black text-primary mb-2 uppercase tracking-[0.2em]">{skill.category}</div>
                <div className="text-base font-bold text-white mb-3 tracking-tight">{skill.skill}</div>
                <div className={`text-[9px] uppercase font-black px-3 py-1 rounded-full w-fit ${
                  skill.priority === 'Critical' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-primary/10 text-primary border border-primary/20'
                }`}>
                  {skill.priority} Priority
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Projects */}
        <motion.div variants={itemVariants} className="glass-card p-8 group overflow-hidden">
          <div className="p-5 rounded-3xl bg-accent/10 text-accent w-fit mb-8 group-hover:scale-110 transition-all duration-500 shadow-2xl shadow-accent/10">
            <BookOpen size={28} />
          </div>
          <h4 className="text-2xl font-black text-white mb-8 tracking-tight">Project Roadmap</h4>
          <div className="space-y-5">
            {recommendations.projects.map((proj, i) => (
              <div key={i} className="p-5 rounded-3xl bg-white/[0.02] border border-white/5 hover:border-accent/30 transition-all duration-300">
                <div className="text-base font-bold text-white mb-2 tracking-tight">{proj.title}</div>
                <div className="text-[11px] text-slate-500 font-medium leading-relaxed mb-4">{proj.description}</div>
                <div className="flex flex-wrap gap-2">
                  {proj.tech_stack.map((t, j) => (
                    <span key={j} className="text-[9px] font-black text-accent bg-accent/10 px-3 py-1 rounded-full uppercase border border-accent/20 tracking-wider font-mono">{t}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Internships */}
        <motion.div variants={itemVariants} className="glass-card p-8 group overflow-hidden">
          <div className="p-5 rounded-3xl bg-indigo-500/10 text-indigo-400 w-fit mb-8 group-hover:scale-110 transition-all duration-500 shadow-2xl shadow-indigo-500/10">
            <Briefcase size={28} />
          </div>
          <h4 className="text-2xl font-black text-white mb-8 tracking-tight">Career Paths</h4>
          <div className="space-y-5">
            {recommendations.internships.map((job, i) => (
              <div key={i} className="p-5 rounded-3xl bg-white/[0.02] border border-white/5 hover:border-indigo-500/30 transition-all duration-300">
                <div className="text-base font-bold text-white mb-2 tracking-tight">{job.role}</div>
                <div className="text-[11px] text-slate-500 font-medium leading-relaxed mb-4">{job.why}</div>
                <div className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] bg-indigo-500/5 p-2 rounded-xl border border-indigo-500/10 w-fit">AI Match: {job.match_score}%</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* 3. Deep Analysis Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* XAI Chart */}
        <motion.div variants={itemVariants} className="glass-card p-8 overflow-hidden">
          <h4 className="text-[10px] font-black tracking-[0.3em] text-slate-500 uppercase mb-10 flex items-center gap-3">
            <TrendingUp size={16} />
            Explainable AI (XAI)
          </h4>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={featureData} layout="vertical" margin={{ left: 10, right: 30 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" stroke="#475569" fontSize={11} fontWeight="700" tickLine={false} axisLine={false} width={80} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.01)' }} />
                <Bar dataKey="Impact" radius={[0, 4, 4, 0]} barSize={24}>
                  {featureData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={`hsl(245, 85%, ${65 - index * 6}%)`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[10px] text-slate-600 font-bold uppercase tracking-[0.3em] mt-8 text-center italic">
            Feature contribution weights to the current prediction
          </p>
        </motion.div>

        {/* Career Advice Card */}
        <motion.div variants={itemVariants} className="glass-card p-10 flex flex-col justify-center text-center relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-12 opacity-5 rotate-12 group-hover:scale-125 transition-transform duration-1000">
                <Zap size={200} />
             </div>
             <div className="relative z-10">
                <h4 className="text-[10px] font-black tracking-[0.4em] text-primary uppercase mb-10">Expert AI Verdict</h4>
                <p className="text-xl md:text-2xl font-black text-white leading-[1.4] italic tracking-tight">
                  "{recommendations.career_advice}"
                </p>
                <div className="mt-12 flex items-center justify-center gap-6">
                    <div className="h-px flex-1 bg-white/5" />
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-[9px] font-black text-slate-600 uppercase tracking-[0.3em]">PlacePredict Engine</span>
                      <span className="text-[8px] font-black text-primary/40 uppercase tracking-[0.4em]">v2.1 Unified Analysis</span>
                    </div>
                    <div className="h-px flex-1 bg-white/5" />
                </div>
             </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
