/**
 * PredictorPage — High-impact interface for student evaluation.
 * Combines advanced glassmorphism with smooth motion-driven results.
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PredictionForm from '../components/PredictionForm';
import ResultCard from '../components/ResultCard';
import { predictPlacement } from '../services/api';
import { Sparkles, AlertCircle } from 'lucide-react';

export default function PredictorPage() {
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handlePredict = async (formData) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await predictPlacement(formData);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="py-24 md:py-32 px-4 md:px-8 relative min-h-screen">
      <div className="max-w-5xl mx-auto relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <div className="glass-pill mb-6 inline-flex items-center gap-2 px-6 py-2 mx-auto">
            <Sparkles size={14} className="text-accent" />
            <span className="text-[10px] font-black tracking-[0.2em]">Step 1: Profile Generation</span>
          </div>
          
          <h2 className="text-3xl md:text-5xl lg:text-6xl font-black mb-6 tracking-tighter text-white">
            Predict Your <span className="text-gradient-primary">Trajectory</span>
          </h2>
          
          <p className="text-base md:text-lg text-slate-400 max-w-2xl mx-auto font-medium">
            Fill in your academic and professional details below. Our advanced Random Forest model will 
            calculate your placement probability based on 10,000+ benchmarked profiles.
          </p>
        </motion.div>

        <motion.div 
          layout
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.19, 1, 0.22, 1] }}
          className="glass-card p-12 shadow-2xl relative overflow-visible"
        >
          <PredictionForm onSubmit={handlePredict} isLoading={isLoading} />
        </motion.div>

        <AnimatePresence mode="wait">
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="mt-12 p-6 rounded-[1.5rem] bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center gap-3 font-bold"
            >
              <AlertCircle size={20} />
              Error: {error}
            </motion.div>
          )}

          {result && (
            <motion.div 
              key="result-card"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: [0.19, 1, 0.22, 1] }}
              className="mt-16"
            >
              <ResultCard result={result} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
