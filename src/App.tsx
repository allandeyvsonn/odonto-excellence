/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import BotaoAnimacoes from './components/BotaoAnimacoes/BotaoAnimacoes';
import Navbar from './components/Navbar/Navbar';
import Palco from './components/Palco/Palco';
import Jornada from './components/Jornada/Jornada';
import BeforeAfter from './components/BeforeAfter/BeforeAfter';
import About from './components/About/About';
import Testimonials from './components/Testimonials/Testimonials';
import FAQ from './components/FAQ/FAQ';
import FinalCTA from './components/FinalCTA/FinalCTA';
import Footer from './components/Footer/Footer';
import FloatingWhatsApp from './components/FloatingWhatsApp/FloatingWhatsApp';

export default function App() {
  return (
    <>
      <Navbar />
      <BotaoAnimacoes />
      <main>
        <Jornada />
        <BeforeAfter />
        <About />
        <Testimonials />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
      <FloatingWhatsApp />
      <Palco />
    </>
  );
}
