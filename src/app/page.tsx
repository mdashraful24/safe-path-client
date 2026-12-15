import Footer from "@/components/layout/public/footer";
import Header from "@/components/layout/public/header";
import CtaSection from "@/components/modules/home/cta-section";
import FaqSection from "@/components/modules/home/faq-section";
import FeaturesSection from "@/components/modules/home/features-section";
import HeroSection from "@/components/modules/home/hero-section";
import HowItWorksSection from "@/components/modules/home/how-it-works-section";
import ImpactSection from "@/components/modules/home/impact-section";
import SafetyCategoriesSection from "@/components/modules/home/safety-categories-section";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-white font-sans selection:bg-emerald-500 selection:text-white dark:bg-slate-950">
      <Header />

      <main className="flex flex-1 flex-col">
        <HeroSection />
        <FeaturesSection />
        <SafetyCategoriesSection />
        <HowItWorksSection />
        <ImpactSection />
        <FaqSection />
        <CtaSection />
      </main>

      <Footer />
    </div>
  );
}
