import { LandingNavbar } from '../components/LandingNavbar';
import { HeroSection } from '../components/HeroSection';
import { ProblemSection } from '../components/ProblemSection';
import { FeaturesSection } from '../components/FeaturesSection';
import { StepsSection } from '../components/StepsSection';
import { DashboardPreview } from '../components/DashboardPreview';
import { CtaSection } from '../components/CtaSection';
import { LandingFooter } from '../components/LandingFooter';

export function LandingPage() {
    return (
        <div className="landing-page d-flex flex-column min-vh-100">
            <LandingNavbar />
            <main className="flex-grow-1">
                <HeroSection />
                <ProblemSection />
                <FeaturesSection />
                <StepsSection />
                <DashboardPreview />
                <CtaSection />
            </main>
            <LandingFooter />
        </div>
    );
}

export default LandingPage;
