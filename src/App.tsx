import { MotionConfig } from 'framer-motion';
import { StageProvider } from './stage';
import PillNav from './kin/PillNav';
import Hero from './kin/Hero';
import OnePlace from './kin/OnePlace';
import Work from './kin/Work';
import Projects from './kin/Projects';
import Contact from './kin/Contact';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StageProvider>
        <PillNav />
        <main className="relative" style={{ overflowX: 'clip' }}>
          <Hero />
          <OnePlace />
          <Work />
          <Projects />
          <Contact />
        </main>
      </StageProvider>
    </MotionConfig>
  );
}
