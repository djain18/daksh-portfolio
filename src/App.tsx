import { MotionConfig } from 'framer-motion';
import Hero from './sections/Hero';
import TopBar from './sections/TopBar';
import Log from './sections/Log';
import Projects from './sections/Projects';
import Contact from './sections/Contact';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <TopBar />
      <main className="bg-black" style={{ overflowX: 'clip' }}>
        <Hero />
        <Log />
        <Projects />
        <Contact />
      </main>
    </MotionConfig>
  );
}
