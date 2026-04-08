/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ScrollTrigger } from './lib/gsap';
import Navbar from './components/Navbar/Navbar';
import Hero from './components/Hero/Hero';
import Services from './components/Services/Services';
import BeforeAfter from './components/BeforeAfter/BeforeAfter';
import About from './components/About/About';
import Testimonials from './components/Testimonials/Testimonials';
import FAQ from './components/FAQ/FAQ';
import FinalCTA from './components/FinalCTA/FinalCTA';
import Footer from './components/Footer/Footer';
import FloatingWhatsApp from './components/FloatingWhatsApp/FloatingWhatsApp';

export const AppReadyContext = createContext(false);
export const useAppReady = () => useContext(AppReadyContext);

const LoadingScreen = () => {
  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        background: 'radial-gradient(circle at center, rgba(10, 10, 10, 1), rgba(5, 5, 5, 1))',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 9999,
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        style={{ marginBottom: '32px' }}
      >
        <svg width="80" height="80" viewBox="0 0 64 64" style={{ overflow: 'visible' }}>
          <defs>
            <clipPath id="toothFill">
              <motion.rect
                x="0"
                y="64"
                width="64"
                height="64"
                initial={{ y: 64 }}
                animate={{ y: 0 }}
                transition={{ duration: 1.2, ease: 'easeInOut' }}
              />
            </clipPath>
          </defs>
          <path
            d="M32 6C25.5 6 20 9.5 17 13.5C14.5 12 11.5 11.5 9.5 13C7 14.5 6 18 6.5 22C7 26 8.5 29 10 31C11 36 12 44 14 50C15 54 17 58 20 58C23 58 24 55 25 51C26 47 27 43 32 43C37 43 38 47 39 51C40 55 41 58 44 58C47 58 49 54 50 50C52 44 53 36 54 31C55.5 29 57 26 57.5 22C58 18 57 14.5 54.5 13C52.5 11.5 49.5 12 47 13.5C44 9.5 38.5 6 32 6Z"
            fill="none"
            stroke="#c9a84c"
            strokeWidth="1.5"
            opacity="0.6"
          />
          <path
            d="M32 6C25.5 6 20 9.5 17 13.5C14.5 12 11.5 11.5 9.5 13C7 14.5 6 18 6.5 22C7 26 8.5 29 10 31C11 36 12 44 14 50C15 54 17 58 20 58C23 58 24 55 25 51C26 47 27 43 32 43C37 43 38 47 39 51C40 55 41 58 44 58C47 58 49 54 50 50C52 44 53 36 54 31C55.5 29 57 26 57.5 22C58 18 57 14.5 54.5 13C52.5 11.5 49.5 12 47 13.5C44 9.5 38.5 6 32 6Z"
            fill="#00c4a1"
            clipPath="url(#toothFill)"
          />
        </svg>
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3, ease: 'easeOut' }}
        style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: '28px',
          fontStyle: 'italic',
          color: '#00c4a1',
          fontWeight: 600,
          margin: '0 0 8px 0',
          letterSpacing: '-0.5px',
        }}
      >
        Odonto Excellence
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.5, ease: 'easeOut' }}
        style={{
          fontFamily: "'DM Sans', sans-serif",
          fontSize: '13px',
          color: 'rgba(255, 255, 255, 0.6)',
          margin: '0 0 24px 0',
          letterSpacing: '0.5px',
          textTransform: 'uppercase',
        }}
      >
        Cuidando do seu sorriso
      </motion.p>

      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1.3, ease: 'easeInOut' }}
        style={{
          width: '200px',
          height: '2px',
          backgroundColor: '#00c4a1',
          transformOrigin: 'left',
        }}
      />
    </div>
  );
};

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsLoading(false);
    }, 1500);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isLoading) return;

    const readyTimer = window.setTimeout(() => {
      setAppReady(true);
    }, 600);

    return () => window.clearTimeout(readyTimer);
  }, [isLoading]);

  useEffect(() => {
    if (!appReady) return;

    const refresh = () => ScrollTrigger.refresh();
    const rafId = window.requestAnimationFrame(refresh);
    const timeoutId = window.setTimeout(refresh, 300);
    const handleLoad = () => refresh();

    window.addEventListener('load', handleLoad);

    if (document.fonts?.ready) {
      document.fonts.ready.then(refresh);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      window.removeEventListener('load', handleLoad);
    };
  }, [appReady]);

  return (
    <AppReadyContext.Provider value={appReady}>
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              zIndex: 9999,
            }}
          >
            <LoadingScreen />
          </motion.div>
        )}
      </AnimatePresence>

      <Navbar />
      <main>
        <Hero />
        <Services />
        <BeforeAfter />
        <About />
        <Testimonials />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </AppReadyContext.Provider>
  );
}
