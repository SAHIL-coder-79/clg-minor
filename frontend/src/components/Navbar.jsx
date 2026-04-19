import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, Binary, Home, FileText, Menu, X } from 'lucide-react';

/**
 * Navbar component — sticky top navigation with premium glassmorphism.
 * Includes a mobile hamburger menu with animated slide-down overlay.
 */

const navLinks = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/predict', label: 'Predictor', icon: Binary },
  { to: '/resume', label: 'Resume', icon: FileText },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <motion.nav 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.19, 1, 0.22, 1] }}
      className="sticky top-0 z-50 navbar-glass py-6 md:py-7 border-b border-white/5"
    >
      <div className="container mx-auto max-w-7xl px-6 md:px-8 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group" onClick={() => setMobileOpen(false)}>
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-black text-xl shadow-2xl shadow-primary/20 group-hover:scale-110 transition-transform duration-500">
            P
          </div>
          <span className="text-xl md:text-2xl font-black tracking-tight text-white group-hover:opacity-80 transition-opacity">
            PlacePredict <span className="text-gradient-primary">AI</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <NavLink 
              key={to}
              to={to} 
              className={({ isActive }) => `flex items-center gap-2 text-sm font-bold tracking-wide transition-all duration-300 ${isActive ? 'text-primary' : 'text-slate-400 hover:text-white'}`}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </div>

        {/* Mobile Menu Toggle */}
        <button 
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Navigation Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.19, 1, 0.22, 1] }}
            className="md:hidden overflow-hidden border-t border-white/5"
          >
            <div className="px-6 py-6 space-y-2">
              {navLinks.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) => `flex items-center gap-4 px-5 py-4 rounded-2xl text-base font-bold transition-all duration-300 ${
                    isActive 
                      ? 'text-primary bg-primary/10 border border-primary/20' 
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon size={20} />
                  {label}
                </NavLink>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
