import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import Sponsors from "@/components/Sponsors";
import MonthlyOffers from "@/components/MonthlyOffers";
import Benefits from "@/components/Benefits";
import Specialties from "@/components/Specialties";
import Advantages from "@/components/Advantages";
import PricingPlans from "@/components/PricingPlans";
import HowItWorks from "@/components/HowItWorks";
import ProjetoMaisVisao from "@/components/ProjetoMaisVisao";
import FAQ from "@/components/FAQ";
import PreRegistration from "@/components/PreRegistration";
import Footer from "@/components/Footer";
import WhatsAppChat from "@/components/WhatsAppChat";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <HeroSection />
      <Sponsors />
      <MonthlyOffers />
      <Benefits />
      <Specialties />
      <Advantages />
      <PricingPlans />
      <HowItWorks />
      <ProjetoMaisVisao />
      <FAQ />
      <PreRegistration />
      <Footer />
      <WhatsAppChat />
    </div>
  );
};

export default Index;
