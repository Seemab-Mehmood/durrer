import { useRef } from 'react';
import {
  BackgroundWireframeWatermark,
  FloatingDockedEmblem,
  StickyNavbar,
  useDurerScrollMotion,
} from './components/ScrollDockSystem';
import { HeroSection } from './components/HeroSection';
import { RackSimulator } from './components/RackSimulator';
import { ArchitecturePhysics } from './components/ArchitecturePhysics';
import { BrandIdentityFooter } from './components/BrandIdentityFooter';

export function App() {
  const heroSlotRef = useRef<HTMLDivElement | null>(null);
  const dockSlotRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress, dockProgress, doorAngle, watermarkRotate } = useDurerScrollMotion();

  return (
    <div className="relative min-h-screen bg-obsidian-rack text-titanium-white">
      {/* Deep-scroll background architectural wireframe watermark tied to scrollYProgress */}
      <BackgroundWireframeWatermark
        scrollYProgress={scrollYProgress}
        watermarkRotate={watermarkRotate}
      />

      {/* Sticky glassmorphic navigation bar with 32px left emblem dock */}
      <StickyNavbar
        dockSlotRef={dockSlotRef}
        dockProgress={dockProgress}
        doorAngle={doorAngle}
      />

      {/* Hardware-accelerated scroll-linked Open Aperture emblem (140px Hero -> 32px Navbar + 30° door swing) */}
      <FloatingDockedEmblem
        heroSlotRef={heroSlotRef}
        dockSlotRef={dockSlotRef}
        dockProgress={dockProgress}
        doorAngle={doorAngle}
      />

      <main className="relative z-10">
        <HeroSection
          heroSlotRef={heroSlotRef}
          dockProgress={dockProgress}
          doorAngle={doorAngle}
        />
        <RackSimulator />
        <ArchitecturePhysics />
        <BrandIdentityFooter />
      </main>
    </div>
  );
}

export default App;
