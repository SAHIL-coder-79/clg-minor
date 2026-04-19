import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Upload, FileText, AlertCircle, CheckCircle2, Loader2,
  Sparkles, Code2, FolderOpen, Award, ArrowRight, X
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { analyzeResume } from '../services/api';

/**
 * ResumePage — Premium resume analysis interface.
 * Features drag-and-drop upload, progress animation, and rich result display.
 */
export default function ResumePage() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  const handleFile = (f) => {
    if (!f) return;
    if (!f.name.endsWith('.pdf')) {
      setError('Only PDF files are supported.');
      return;
    }
    setFile(f);
    setError(null);
    setResult(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0];
    handleFile(droppedFile);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleSubmit = async () => {
    if (!file) return;
    setIsLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await analyzeResume(file);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  const clearFile = () => {
    setFile(null);
    setResult(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const scoreColor = (score) => {
    if (score >= 75) return 'text-emerald-400';
    if (score >= 50) return 'text-amber-400';
    return 'text-rose-400';
  };

  const scoreRingColor = (score) => {
    if (score >= 75) return 'stroke-emerald-400';
    if (score >= 50) return 'stroke-amber-400';
    return 'stroke-rose-400';
  };

  return (
    <section className="py-24 md:py-32 px-4 md:px-8 relative min-h-screen">
      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12 md:mb-16"
        >
          <div className="glass-pill mb-6 inline-flex items-center gap-2 px-6 py-2 mx-auto">
            <Sparkles size={14} className="text-accent" />
            <span className="text-[10px] font-black tracking-[0.2em]">Resume Intelligence</span>
          </div>
          
          <h2 className="text-3xl md:text-5xl lg:text-6xl font-black mb-6 tracking-tighter text-white">
            Analyze Your <span className="text-gradient-primary">Resume</span>
          </h2>
          
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto font-medium">
            Upload your PDF resume and our AI will extract skills, detect projects, 
            and score your career readiness instantly.
          </p>
        </motion.div>

        {/* Upload Zone */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.19, 1, 0.22, 1] }}
          className="glass-card p-8 md:p-12 mb-8"
        >
          {/* Drag & Drop Area */}
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => !file && inputRef.current?.click()}
            className={`relative rounded-3xl border-2 border-dashed p-10 md:p-16 text-center cursor-pointer transition-all duration-500 ${
              isDragging 
                ? 'border-primary bg-primary/5 scale-[1.02]' 
                : file 
                  ? 'border-emerald-500/30 bg-emerald-500/5' 
                  : 'border-white/10 hover:border-white/20 hover:bg-white/[0.02]'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />

            {file ? (
              <div className="flex flex-col items-center gap-4">
                <div className="p-4 rounded-2xl bg-emerald-500/10 text-emerald-400">
                  <FileText size={36} />
                </div>
                <div>
                  <p className="text-lg font-black text-white mb-1">{file.name}</p>
                  <p className="text-xs text-slate-500 font-bold">
                    {(file.size / 1024).toFixed(1)} KB — PDF
                  </p>
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); clearFile(); }}
                  className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-rose-400 transition-colors mt-2"
                >
                  <X size={14} />
                  Remove
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4">
                <motion.div
                  animate={{ y: isDragging ? -5 : 0 }}
                  className="p-5 rounded-3xl bg-white/5 text-slate-400"
                >
                  <Upload size={40} />
                </motion.div>
                <div>
                  <p className="text-lg font-bold text-white mb-2">
                    Drop your resume here or <span className="text-primary">browse</span>
                  </p>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-[0.15em]">
                    PDF files only • Max 10MB
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Analyze Button */}
          {file && !result && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8"
            >
              <button
                onClick={handleSubmit}
                disabled={isLoading}
                className="w-full relative group overflow-hidden rounded-[2rem] bg-white p-5 text-bg-deep font-black text-xl hover:scale-[1.02] active:scale-95 transition-all duration-500 shadow-[0_0_50px_rgba(255,255,255,0.1)] flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    ANALYZING RESUME...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-6 h-6 group-hover:rotate-12 transition-transform" />
                    ANALYZE RESUME
                  </>
                )}
              </button>
            </motion.div>
          )}
        </motion.div>

        {/* Error State */}
        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="mb-8 p-6 rounded-[1.5rem] bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center gap-3 font-bold"
            >
              <AlertCircle size={20} />
              Error: {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: [0.19, 1, 0.22, 1] }}
              className="space-y-8"
            >
              {/* Score + Summary Row */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Score Ring */}
                <div className="md:col-span-4 glass-card p-10 flex flex-col items-center justify-center">
                  <div className="relative w-48 h-48 mb-6">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                      <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="8" />
                      <motion.circle
                        cx="60" cy="60" r="54" fill="none"
                        strokeWidth="8"
                        strokeLinecap="round"
                        initial={{ strokeDasharray: "0 339" }}
                        animate={{ strokeDasharray: `${result.resume_score * 3.39} 339` }}
                        transition={{ duration: 2, ease: [0.19, 1, 0.22, 1], delay: 0.3 }}
                        className={scoreRingColor(result.resume_score)}
                        style={{ filter: "drop-shadow(0 0 8px currentColor)" }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className={`text-5xl font-black tracking-tighter ${scoreColor(result.resume_score)}`}>
                        {Math.round(result.resume_score)}
                      </span>
                      <span className="text-[10px] font-black tracking-[0.3em] text-slate-500 uppercase mt-2">/ 100</span>
                    </div>
                  </div>
                  <h4 className="text-[10px] font-black tracking-[0.3em] text-slate-500 uppercase">Resume Score</h4>
                </div>

                {/* Summary Stats */}
                <div className="md:col-span-8 glass-card p-10">
                  <h3 className="text-2xl font-black text-white mb-8 tracking-tight flex items-center gap-3">
                    <CheckCircle2 className="text-emerald-400" size={24} />
                    Analysis Complete
                  </h3>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/5">
                      <div className="flex items-center gap-3 mb-3">
                        <Code2 size={18} className="text-primary" />
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Skills Found</span>
                      </div>
                      <div className="text-4xl font-black text-white tracking-tighter">
                        {result.skills.length}
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/5">
                      <div className="flex items-center gap-3 mb-3">
                        <FolderOpen size={18} className="text-accent" />
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Projects</span>
                      </div>
                      <div className="text-4xl font-black text-white tracking-tighter">
                        {result.project_count}
                      </div>
                    </div>
                  </div>

                  {/* Sections Found */}
                  <div className="mt-6">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] block mb-3">Sections Detected</span>
                    <div className="flex flex-wrap gap-2">
                      {result.sections_found.map((s, i) => (
                        <span key={i} className="glass-pill text-[10px] px-3 py-1">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Skills List */}
              {result.skills.length > 0 && (
                <div className="glass-card p-8 md:p-10">
                  <h4 className="text-[10px] font-black tracking-[0.3em] text-slate-500 uppercase mb-6 flex items-center gap-3">
                    <Award size={16} className="text-primary" />
                    Identified Skills
                  </h4>
                  <div className="flex flex-wrap gap-2.5">
                    {result.skills.map((skill, i) => (
                      <motion.span
                        key={i}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.05 }}
                        className="px-4 py-2 rounded-full text-sm font-bold bg-primary/10 text-primary-light border border-primary/20 hover:bg-primary/20 transition-colors"
                      >
                        {skill}
                      </motion.span>
                    ))}
                  </div>
                </div>
              )}

              {/* Next Step CTA */}
              <div className="glass-card p-8 md:p-10 text-center">
                <p className="text-lg text-slate-400 font-medium mb-6">
                  Want a deeper analysis? Run a full placement prediction with your academic data.
                </p>
                <Link
                  to="/predict"
                  className="inline-flex items-center gap-3 px-10 py-5 rounded-[2rem] bg-white text-bg-deep font-black text-lg hover:scale-105 active:scale-95 transition-all duration-500 shadow-2xl"
                >
                  Run Full Prediction
                  <ArrowRight size={20} />
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
