import { MotionConfig } from 'framer-motion';

import { CapabilitiesSection } from '@/features/landing/components/CapabilitiesSection';
import { ChargingWorkflow } from '@/features/landing/components/ChargingWorkflow';
import { FinalCTA } from '@/features/landing/components/FinalCTA';
import { HeroSection } from '@/features/landing/components/HeroSection';
import { HowItWorks } from '@/features/landing/components/HowItWorks';
import { InfrastructureSection } from '@/features/landing/components/InfrastructureSection';
import { LandingFooter } from '@/features/landing/components/LandingFooter';
import { LandingNavbar } from '@/features/landing/components/LandingNavbar';
import { PlatformOverview } from '@/features/landing/components/PlatformOverview';
import { ProductPreview } from '@/features/landing/components/ProductPreview';
import { SecuritySection } from '@/features/landing/components/SecuritySection';

export function LandingPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-clip bg-background text-foreground">
        <LandingNavbar />
        <main>
          <HeroSection />
          <InfrastructureSection />
          <PlatformOverview />
          <ChargingWorkflow />
          <SecuritySection />
          <HowItWorks />
          <CapabilitiesSection />
          <ProductPreview />
          <FinalCTA />
        </main>
        <LandingFooter />
      </div>
    </MotionConfig>
  );
}

