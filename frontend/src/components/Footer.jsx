import { Link } from 'react-router-dom';
import { Target, Binary, LayoutDashboard, FileText, Cpu } from 'lucide-react';

/**
 * Footer — Professional 3-column layout with branding, links, and tech stack.
 */

const quickLinks = [
  { to: '/', label: 'Home' },
  { to: '/predict', label: 'Predictor' },
  { to: '/resume', label: 'Resume Analyzer' },
  { to: '/dashboard', label: 'Dashboard' },
];

const techStack = [
  { label: 'React', color: 'text-cyan-400' },
  { label: 'FastAPI', color: 'text-emerald-400' },
  { label: 'Scikit-learn', color: 'text-amber-400' },
  { label: 'Tailwind', color: 'text-sky-400' },
];

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/5 mt-auto">
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-16">
          
          {/* Column 1: Branding */}
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-black text-lg shadow-xl shadow-primary/20">
                P
              </div>
              <span className="text-lg font-black tracking-tight text-white">
                PlacePredict <span className="text-gradient-primary">AI</span>
              </span>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed max-w-xs font-medium">
              AI-powered placement prediction engine built to help engineering students maximize their career readiness.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-6">Quick Links</h4>
            <ul className="space-y-3">
              {quickLinks.map(link => (
                <li key={link.to}>
                  <Link 
                    to={link.to} 
                    className="text-sm text-slate-400 hover:text-white font-semibold transition-colors duration-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Tech Stack */}
          <div>
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-6">Built With</h4>
            <div className="flex flex-wrap gap-2.5">
              {techStack.map(tech => (
                <span 
                  key={tech.label}
                  className={`text-[10px] font-black uppercase tracking-[0.15em] px-3.5 py-1.5 rounded-full bg-white/[0.03] border border-white/5 ${tech.color}`}
                >
                  {tech.label}
                </span>
              ))}
            </div>
            <div className="mt-8 flex items-center gap-2 text-[11px] text-slate-600 font-semibold">
              <Cpu size={14} className="text-primary/40" />
              <span>Powered by Random Forest & XAI</span>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[11px] text-slate-600 font-semibold">
            © {new Date().getFullYear()} PlacePredict AI. All rights reserved.
          </p>
          <p className="text-[10px] text-slate-700 font-bold uppercase tracking-[0.2em]">
            v2.1 — Premium Engine
          </p>
        </div>
      </div>
    </footer>
  );
}
