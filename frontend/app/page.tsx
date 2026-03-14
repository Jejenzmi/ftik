import Topbar from "./components/Topbar";
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import DeanSection from "./components/DeanSection";
import NewsSection from "./components/NewsSection";
import AnnouncementSection from "./components/AnnouncementSection";
import ProdiSection from "./components/ProdiSection";
import { GallerySection, PartnersSection, TestimonialsSection } from "./components/ExtraSections";
import CTASection from "./components/CTASection";
import Footer from "./components/Footer";
import ScrollReveal from "./components/ScrollReveal";

export default function Home() {
  return (
    <>
      <ScrollReveal />
      <Topbar />
      <Navbar />
      <HeroSection />
      <DeanSection />
      <NewsSection />
      <AnnouncementSection />
      <ProdiSection />
      <GallerySection />
      <PartnersSection />
      <TestimonialsSection />
      <CTASection />
      <Footer />
    </>
  );
}
