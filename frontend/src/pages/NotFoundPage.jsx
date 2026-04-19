import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Home, AlertTriangle } from 'lucide-react';

/**
 * NotFoundPage — Styled 404 page with animated entrance.
 */
export default function NotFoundPage() {
  return (
    <section className="flex-1 flex items-center justify-center px-8 py-24 min-h-[70vh]">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: [0.19, 1, 0.22, 1] }}
        className="text-center max-w-xl"
      >
        {/* Icon */}
        <motion.div 
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          className="inline-flex p-6 rounded-3xl bg-rose-500/10 text-rose-400 mb-10 shadow-2xl shadow-rose-500/10"
        >
          <AlertTriangle size={48} />
        </motion.div>

        {/* Big 404 */}
        <h1 className="text-[10rem] md:text-[14rem] font-black text-white/[0.03] leading-none tracking-tighter select-none -mb-16 md:-mb-24">
          404
        </h1>
        
        <h2 className="text-4xl md:text-5xl font-black text-white mb-6 tracking-tighter relative z-10">
          Page <span className="text-rose-400">Not Found</span>
        </h2>
        
        <p className="text-lg text-slate-400 font-medium mb-12 leading-relaxed">
          The page you're looking for doesn't exist or has been moved. 
          Let's get you back to analyzing placements.
        </p>

        <Link
          to="/"
          className="inline-flex items-center gap-3 px-10 py-5 rounded-[2rem] bg-white text-[#05060b] font-black text-lg hover:scale-105 active:scale-95 transition-all duration-500 shadow-2xl"
        >
          <Home size={22} />
          Back to Home
        </Link>
      </motion.div>
    </section>
  );
}
