import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import LandingPage from './pages/LandingPage';
import PredictorPage from './pages/PredictorPage';
import DashboardPage from './pages/DashboardPage';
import ResumePage from './pages/ResumePage';
import NotFoundPage from './pages/NotFoundPage';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

/**
 * AnimatedRoutes — handles the transition logic for each route change.
 */
function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageWrapper><LandingPage /></PageWrapper>} />
        <Route path="/predict" element={<PageWrapper><PredictorPage /></PageWrapper>} />
        <Route path="/resume" element={<PageWrapper><ResumePage /></PageWrapper>} />
        <Route path="/dashboard" element={<PageWrapper><DashboardPage /></PageWrapper>} />
        <Route path="*" element={<PageWrapper><NotFoundPage /></PageWrapper>} />
      </Routes>
    </AnimatePresence>
  );
}

/**
 * PageWrapper — Standardized entrance animation.
 */
function PageWrapper({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.4 }}
      className="flex-1 flex flex-col pt-20"
    >
      {children}
    </motion.div>
  );
}

function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col relative bg-[#05060b]">
        {/* Animated Background Mesh */}
        <div className="bg-mesh" />
        
        <Navbar />
        <main className="flex-1 flex flex-col items-center relative z-10 w-full">
          <div className="w-full max-w-7xl mx-auto px-4 md:px-8 flex-1 flex flex-col">
            <AnimatedRoutes />
          </div>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
