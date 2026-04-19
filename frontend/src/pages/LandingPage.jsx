import { motion } from 'framer-motion';
import { 
  Target, BarChart3, ShieldCheck, Zap, ArrowRight, Sparkles,
  CheckCircle2, Users, Brain, FileSearch, TrendingUp, Star,
  GraduationCap, Briefcase, Code2
} from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * LandingPage — Multi-section professional landing page.
 * Sections: Hero → Stats → How It Works → Features → Testimonials → CTA
 */

/* ─── Animation Presets ────────────────────────────────────────── */
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.2 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 1, ease: [0.19, 1, 0.22, 1] } }
};

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 1, ease: [0.19, 1, 0.22, 1] } }
};

/* ─── Data ─────────────────────────────────────────────────── */
const stats = [
  { value: '12', label: 'Features Analyzed', suffix: '' },
  { value: '94', label: 'Prediction Accuracy', suffix: '%' },
  { value: '2', label: 'ML Models Active', suffix: '' },
  { value: '< 1', label: 'Second Response', suffix: 's' },
];

const steps = [
  {
    num: '01',
    title: 'Enter Your Profile',
    desc: 'Fill in 12 academic & professional features — CGPA, skills, internships, projects, and more.',
    icon: GraduationCap,
    color: 'primary'
  },
  {
    num: '02',
    title: 'AI Analysis',
    desc: 'Our Random Forest model predicts placement probability and identifies skill gaps vs. industry benchmarks.',
    icon: Brain,
    color: 'accent'
  },
  {
    num: '03',
    title: 'Get Your Roadmap',
    desc: 'Receive personalized recommendations for skills, projects, and career paths to maximize readiness.',
    icon: TrendingUp,
    color: 'primary-light'
  },
];

const features = [
  {
    title: 'Predictive Intelligence',
    desc: 'Dual-model ensemble (Random Forest + Logistic Regression) trained on benchmark placement data with heuristic fallback.',
    icon: Target,
    color: 'bg-primary/10',
    iconColor: 'text-primary'
  },
  {
    title: 'Skill Gap Analysis',
    desc: 'Weighted evaluation of 12 professional features against ideal placement profiles with severity-ranked priorities.',
    icon: BarChart3,
    color: 'bg-accent/10',
    iconColor: 'text-accent'
  },
  {
    title: 'Career Roadmap',
    desc: 'Context-aware suggestions for technical skills, project ideas, and internship roles based on your specific gaps.',
    icon: Zap,
    color: 'bg-indigo-500/10',
    iconColor: 'text-indigo-400'
  },
  {
    title: 'Resume Analyzer',
    desc: 'Upload your PDF resume and get instant skill extraction, project detection, and a balanced readiness score.',
    icon: FileSearch,
    color: 'bg-emerald-500/10',
    iconColor: 'text-emerald-400'
  },
  {
    title: 'Risk Assessment',
    desc: 'Synergistic risk engine evaluates deal-breaker combinations — backlogs × GPA, skills × experience gaps.',
    icon: ShieldCheck,
    color: 'bg-rose-500/10',
    iconColor: 'text-rose-400'
  },
  {
    title: 'Progress Dashboard',
    desc: 'Track your readiness evolution with interactive charts — radar profiles, growth trends, and prediction history.',
    icon: TrendingUp,
    color: 'bg-amber-500/10',
    iconColor: 'text-amber-400'
  },
];

const testimonials = [
  {
    name: 'Aarav Sharma',
    role: 'CSE, Final Year — NIT Surat',
    text: 'PlacePredict helped me identify exactly what I was missing. I improved my coding score and got placed at Amazon within 3 months.',
    score: 89,
    avatar: '👨‍💻'
  },
  {
    name: 'Priya Desai',
    role: 'IT, Final Year — VJTI Mumbai',
    text: 'The skill gap analysis was spot-on. It told me to focus on communication and mock interviews — that made all the difference.',
    score: 76,
    avatar: '👩‍🎓'
  },
  {
    name: 'Rohan Kulkarni',
    role: 'ECE, Pre-Final Year — COEP',
    text: 'I was at 42% readiness. The project roadmap suggestions helped me build 2 solid projects and jump to 78% in 2 months.',
    score: 78,
    avatar: '🎯'
  },
];

export default function LandingPage() {
  return (
    <div className="relative overflow-hidden w-full">

      {/* ═══ SECTION 1: HERO ═══════════════════════════════════════ */}
      <section className="pt-20 md:pt-28 pb-20 md:pb-28 relative z-10 w-full">
        <div className="max-w-6xl mx-auto text-center px-4 md:px-8">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="glass-pill mb-8 md:mb-10 px-6 py-2.5 inline-block mx-auto"
          >
            <span className="flex items-center gap-2 text-[10px] font-black tracking-[0.3em] uppercase">
              <ShieldCheck size={14} className="text-primary" />
              v2.1 Premium AI Engine Active
            </span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="text-4xl md:text-5xl lg:text-6xl font-black mb-8 tracking-tighter text-white leading-[1.1]"
          >
            Predict Your <span className="text-gradient-primary">Placement</span> <br className="hidden sm:block" /> 
            Engineering <span className="text-gradient">Success</span>.
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="text-base md:text-lg text-slate-400 max-w-2xl mx-auto mb-10 md:mb-14 font-medium leading-relaxed"
          >
            The industry's most sophisticated placement predictor. 
            Analyze your profile, identify gaps, and get AI-verified readiness in seconds.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-5"
          >
            <Link 
              to="/predict" 
              className="w-full sm:w-auto px-8 py-4 rounded-[2rem] bg-white text-bg-deep font-black text-base hover:scale-105 active:scale-95 transition-all duration-500 shadow-2xl flex items-center justify-center gap-3"
            >
              Start Analysis 
              <ArrowRight />
            </Link>
            <Link 
              to="/resume" 
              className="w-full sm:w-auto px-8 py-4 rounded-[2rem] bg-white/5 border border-white/10 text-white font-bold text-base hover:bg-white/10 hover:border-white/20 transition-all duration-500 flex items-center justify-center gap-3"
            >
              <FileSearch size={22} />
              Analyze Resume
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ═══ SECTION 2: STATS BAR ══════════════════════════════════ */}
      <section className="py-12 md:py-16 relative z-10 w-full border-y border-white/5 bg-white/[0.01]">
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-50px' }}
          className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-6 px-6 md:px-8"
        >
          {stats.map((stat, i) => (
            <motion.div 
              key={i} 
              variants={itemVariants}
              className="text-center"
            >
              <div className="text-3xl md:text-4xl font-black text-white tracking-tighter mb-2">
                {stat.value}<span className="text-primary text-xl md:text-2xl">{stat.suffix}</span>
              </div>
              <div className="text-[10px] md:text-[11px] font-black text-slate-500 uppercase tracking-[0.2em]">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ═══ SECTION 3: HOW IT WORKS ═══════════════════════════════ */}
      <section className="py-24 md:py-32 relative z-10 w-full px-4 md:px-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          className="max-w-6xl mx-auto"
        >
          <motion.div variants={itemVariants} className="text-center mb-16 md:mb-20">
            <div className="glass-pill mb-6 px-6 py-2 inline-block mx-auto">
              <span className="text-[10px] font-black tracking-[0.3em] uppercase flex items-center gap-2">
                <Sparkles size={14} className="text-accent" />
                Simple Process
              </span>
            </div>
            <h2 className="text-3xl md:text-5xl font-black text-white tracking-tighter mb-5">
              How It <span className="text-gradient-primary">Works</span>
            </h2>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto font-medium">
              Three steps to understand your placement readiness
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 relative">
            {/* Connecting line (desktop only) */}
            <div className="hidden md:block absolute top-24 left-[16%] right-[16%] h-[2px] bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20" />
            
            {steps.map((step, i) => (
              <motion.div 
                key={i}
                variants={itemVariants}
                className="glass-card p-8 md:p-10 text-center group relative"
              >
                {/* Step number */}
                <div className="text-[10px] font-black tracking-[0.3em] text-slate-600 uppercase mb-6">
                  Step {step.num}
                </div>
                
                {/* Icon */}
                <div className={`inline-flex p-5 rounded-3xl bg-${step.color}/10 mb-8 group-hover:scale-110 transition-transform duration-500 relative z-10`}>
                  <step.icon size={32} className={`text-${step.color}`} />
                </div>

                <h3 className="text-xl md:text-2xl font-black text-white mb-4 tracking-tight">{step.title}</h3>
                <p className="text-sm text-slate-400 font-medium leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ═══ SECTION 4: FEATURES DEEP DIVE ═════════════════════════ */}
      <section className="py-24 md:py-32 relative z-10 w-full px-4 md:px-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          className="max-w-6xl mx-auto"
        >
          <motion.div variants={itemVariants} className="text-center mb-16 md:mb-20">
            <h2 className="text-3xl md:text-5xl font-black text-white tracking-tighter mb-5">
              Everything <span className="text-gradient-primary">Built-In</span>
            </h2>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto font-medium">
              A complete career intelligence platform, not just a prediction tool
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {features.map((feat, idx) => (
              <motion.div 
                key={idx} 
                variants={itemVariants}
                className="glass-card p-8 md:p-10 group"
              >
                <div className={`p-4 md:p-5 rounded-3xl ${feat.color} w-fit mb-6 md:mb-8 group-hover:scale-110 transition-transform duration-500`}>
                  <feat.icon size={26} className={feat.iconColor} />
                </div>
                <h3 className="text-xl md:text-2xl font-black text-white mb-3 md:mb-4 tracking-tight">{feat.title}</h3>
                <p className="text-sm text-slate-400 font-medium leading-relaxed">{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ═══ SECTION 5: TESTIMONIALS ═══════════════════════════════ */}
      <section className="py-24 md:py-32 relative z-10 w-full px-4 md:px-8 border-y border-white/5 bg-white/[0.01]">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          className="max-w-6xl mx-auto"
        >
          <motion.div variants={itemVariants} className="text-center mb-16 md:mb-20">
            <div className="glass-pill mb-6 px-6 py-2 inline-block mx-auto">
              <span className="text-[10px] font-black tracking-[0.3em] uppercase flex items-center gap-2">
                <Star size={14} className="text-amber-400" />
                Student Results
              </span>
            </div>
            <h2 className="text-3xl md:text-5xl font-black text-white tracking-tighter mb-5">
              Real <span className="text-gradient-primary">Impact</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {testimonials.map((t, i) => (
              <motion.div 
                key={i}
                variants={itemVariants}
                className="glass-card p-8 md:p-10 flex flex-col group"
              >
                {/* Stars */}
                <div className="flex gap-1 mb-6">
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} size={16} className="text-amber-400 fill-amber-400" />
                  ))}
                </div>

                {/* Quote */}
                <p className="text-sm md:text-[15px] text-slate-300 font-medium leading-relaxed mb-8 flex-1 italic">
                  "{t.text}"
                </p>

                {/* Author + Score */}
                <div className="flex items-center justify-between pt-6 border-t border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-xl border border-white/10">
                      {t.avatar}
                    </div>
                    <div>
                      <div className="text-sm font-black text-white">{t.name}</div>
                      <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{t.role}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-black text-primary tracking-tighter">{t.score}%</div>
                    <div className="text-[8px] text-slate-600 font-black uppercase tracking-[0.2em]">Readiness</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ═══ SECTION 6: FINAL CTA ══════════════════════════════════ */}
      <section className="py-32 md:py-40 relative z-10 w-full px-4 md:px-8">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          variants={fadeUp}
          className="max-w-4xl mx-auto text-center"
        >
          <div className="glass-card p-12 md:p-20 relative overflow-hidden">
            {/* Background glow */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/15 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-accent/15 rounded-full blur-[120px] pointer-events-none" />
            
            <div className="relative z-10">
              <h2 className="text-3xl md:text-5xl font-black text-white tracking-tighter mb-5 leading-tight">
                Ready to Predict<br />Your <span className="text-gradient-primary">Future</span>?
              </h2>
              <p className="text-lg text-slate-400 max-w-xl mx-auto mb-10 md:mb-12 font-medium">
                Join thousands of students who've used PlacePredict AI to map their career trajectory.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link 
                  to="/predict" 
                  className="w-full sm:w-auto group relative px-12 py-5 rounded-[2rem] bg-white text-bg-deep font-black text-lg hover:scale-105 active:scale-95 transition-all duration-500 shadow-[0_0_40px_rgba(255,255,255,0.1)] flex items-center justify-center gap-3"
                >
                  Start Free Analysis
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link 
                  to="/dashboard" 
                  className="w-full sm:w-auto px-12 py-5 rounded-[2rem] bg-white/5 border border-white/10 text-white font-black text-lg hover:bg-white/10 transition-all duration-500 flex items-center justify-center gap-3"
                >
                  <BarChart3 size={20} />
                  View Dashboard
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
