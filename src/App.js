import { useState, useEffect, useRef, useCallback } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Header from './Components/Header';
import Footer from './Components/Footer';
import BlackholeTransition from './Components/BlackholeTransition';
import Home from './Pages/Home';
import Stories from './Pages/Stories';
import Story from './Pages/Story';
import Games from './Pages/Games';
import './App.css';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function TransitionedApp() {
  const location = useLocation();
  // The page on screen lags behind the URL until the black hole has swallowed it
  const [displayLocation, setDisplayLocation] = useState(location);
  const [transition, setTransition] = useState(() =>
    prefersReducedMotion() ? null : { mode: 'arrive', id: 0 }
  );
  const [suckedIn, setSuckedIn] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const containerRef = useRef(null);
  const latestLocation = useRef(location);
  latestLocation.current = location;

  useEffect(() => {
    if (location.pathname === displayLocation.pathname) {
      if (location.key !== displayLocation.key && !transition) setDisplayLocation(location);
      return;
    }
    // A transition is already running: it swaps to the newest URL when it gets there
    if (transition) return;

    if (prefersReducedMotion()) {
      setDisplayLocation(location);
      window.scrollTo(0, 0);
      return;
    }

    // Pull the page toward the centre of the screen, wherever it is scrolled
    const rect = containerRef.current && containerRef.current.getBoundingClientRect();
    if (rect) {
      setOrigin(`${window.innerWidth / 2 - rect.left}px ${window.innerHeight / 2 - rect.top}px`);
    }
    setSuckedIn(true);
    setTransition({ mode: 'full', id: Date.now() });
  }, [location, displayLocation, transition]);

  const handleSwap = useCallback(() => {
    setDisplayLocation(latestLocation.current);
    setSuckedIn(false);
    window.scrollTo(0, 0);
  }, []);

  const handleDone = useCallback(() => setTransition(null), []);

  return (
    <>
      {transition && (
        <BlackholeTransition
          key={transition.id}
          mode={transition.mode}
          onSwap={handleSwap}
          onDone={handleDone}
        />
      )}
      <div
        ref={containerRef}
        className={`main-container${suckedIn ? ' is-sucked-in' : ''}`}
        style={suckedIn ? { transformOrigin: origin } : undefined}
      >
        <div className="App">
          <Routes location={displayLocation}>
            <Route path="/" element={<Home />} />
            <Route path="/stories" element={<Stories />} />
            <Route path="/story/:title" element={<Story />} />
            <Route path="/games" element={<Games />} />
          </Routes>
        </div>
        <Footer />
      </div>
    </>
  );
}

function App() {
  return (
    <BrowserRouter basename={process.env.PUBLIC_URL}>
      <Header />
      <TransitionedApp />
    </BrowserRouter>
  );
}

export default App;
