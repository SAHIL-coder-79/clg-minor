import { useState } from 'react';
import { Target, Info, Loader2 } from 'lucide-react';

/**
 * PredictionForm — Data collection interface for the model.
 * Enhanced with premium glassmorphism and high-fidelity input styling.
 */
export default function PredictionForm({ onSubmit, isLoading }) {
  const [formData, setFormData] = useState({
    cgpa: 8.0,
    backlogs: 0,
    internships: 1,
    projects: 2,
    tech_skills: 7,
    comm_skills: 7,
    apt_skills: 7,
    certifications: 1,
    workshops: 1,
    coding_score: 75.0,
    hackathon: 1,
    leadership: 0
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' 
        ? (checked ? 1 : 0)
        : parseFloat(value)
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const inputClass = "w-full bg-white/[0.03] border border-white/10 rounded-2xl px-5 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 transition-all duration-300 font-medium text-sm";
  const labelClass = "block text-[11px] font-black text-slate-500 mb-2 ml-1 tracking-widest uppercase";

  return (
    <form onSubmit={handleSubmit} className="space-y-10">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {/* Academics */}
        <div className="space-y-6">
          <h3 className="text-xs font-black tracking-[0.2em] text-primary-light uppercase mb-6 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            Academic Foundation
          </h3>
          <div>
            <label className={labelClass}>CGPA (Current)</label>
            <input
              type="number" step="0.01" min="0" max="10" name="cgpa"
              value={formData.cgpa} onChange={handleChange}
              className={inputClass} placeholder="e.g. 8.5" required
            />
          </div>
          <div>
            <label className={labelClass}>Active Backlogs</label>
            <input
              type="number" min="0" max="20" name="backlogs"
              value={formData.backlogs} onChange={handleChange}
              className={inputClass} required
            />
          </div>
        </div>

        {/* Experience */}
        <div className="space-y-6">
          <h3 className="text-xs font-black tracking-[0.2em] text-accent uppercase mb-6 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
            Applied Experience
          </h3>
          <div>
            <label className={labelClass}>Internships Count</label>
            <input
              type="number" min="0" max="10" name="internships"
              value={formData.internships} onChange={handleChange}
              className={inputClass} required
            />
          </div>
          <div>
            <label className={labelClass}>Major Projects</label>
            <input
              type="number" min="0" max="10" name="projects"
              value={formData.projects} onChange={handleChange}
              className={inputClass} required
            />
          </div>
        </div>

        {/* Technical */}
        <div className="space-y-6">
          <h3 className="text-xs font-black tracking-[0.2em] text-indigo-400 uppercase mb-6 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
            Skill Proficiency
          </h3>
          <div>
            <label className={labelClass}>Tech Score (1-10)</label>
            <input
              type="number" min="0" max="10" name="tech_skills"
              value={formData.tech_skills} onChange={handleChange}
              className={inputClass} required
            />
          </div>
          <div>
            <label className={labelClass}>Coding Score (1-100)</label>
            <input
              type="number" min="0" max="100" name="coding_score"
              value={formData.coding_score} onChange={handleChange}
              className={inputClass} required
            />
          </div>
        </div>
      </div>

      <div className="h-px w-full bg-white/5" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {/* Soft Skills */}
        <div className="space-y-6">
          <div>
            <label className={labelClass}>Communication (1-10)</label>
            <input
              type="number" min="0" max="10" name="comm_skills"
              value={formData.comm_skills} onChange={handleChange}
              className={inputClass} required
            />
          </div>
          <div>
            <label className={labelClass}>Aptitude (1-10)</label>
            <input
              type="number" min="0" max="10" name="apt_skills"
              value={formData.apt_skills} onChange={handleChange}
              className={inputClass} required
            />
          </div>
        </div>

        {/* Extras */}
        <div className="space-y-6">
          <div>
            <label className={labelClass}>Certifications</label>
            <input
              type="number" min="0" max="10" name="certifications"
              value={formData.certifications} onChange={handleChange}
              className={inputClass} required
            />
          </div>
          <div>
            <label className={labelClass}>Workshops Attended</label>
            <input
              type="number" min="0" max="10" name="workshops"
              value={formData.workshops} onChange={handleChange}
              className={inputClass} required
            />
          </div>
        </div>

        {/* Toggles */}
        <div className="flex flex-col justify-center gap-6">
          <label className="flex items-center gap-4 cursor-pointer group">
            <div className="relative">
              <input 
                type="checkbox" name="hackathon" 
                checked={formData.hackathon === 1} onChange={handleChange}
                className="sr-only" 
              />
              <div className={`w-12 h-6 rounded-full transition-colors duration-300 ${formData.hackathon ? 'bg-primary' : 'bg-slate-700'}`} />
              <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform duration-300 ${formData.hackathon ? 'translate-x-6' : ''}`} />
            </div>
            <span className="text-sm font-bold text-slate-300 group-hover:text-white transition-colors">Hackathon Experience</span>
          </label>

          <label className="flex items-center gap-4 cursor-pointer group">
            <div className="relative">
              <input 
                type="checkbox" name="leadership" 
                checked={formData.leadership === 1} onChange={handleChange}
                className="sr-only" 
              />
              <div className={`w-12 h-6 rounded-full transition-colors duration-300 ${formData.leadership ? 'bg-accent' : 'bg-slate-700'}`} />
              <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform duration-300 ${formData.leadership ? 'translate-x-6' : ''}`} />
            </div>
            <span className="text-sm font-bold text-slate-300 group-hover:text-white transition-colors">Leadership Role</span>
          </label>
        </div>
      </div>

      <div className="pt-8">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full relative group overflow-hidden rounded-[2rem] bg-white p-4.5 text-bg-deep font-black text-xl hover:scale-[1.02] active:scale-95 transition-all duration-500 shadow-[0_0_50px_rgba(255,255,255,0.1)] flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-7 h-7 animate-spin" />
              COMPUTING PROJECTIONS...
            </>
          ) : (
            <>
              <Target className="w-6 h-6 group-hover:rotate-12 transition-transform" />
              COMPUTE READINESS
            </>
          )}
        </button>
        <p className="text-center text-[10px] text-slate-500 mt-6 font-bold tracking-widest uppercase flex items-center justify-center gap-2">
          <Info size={12} />
          Powered by Gradient Boosting Intelligence
        </p>
      </div>
    </form>
  );
}
