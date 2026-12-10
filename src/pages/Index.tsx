import { YkHeader } from "@/components/yk/Header";
import { YkFooter } from "@/components/yk/Footer";
import { HeroSequence } from "@/components/yk/HeroSequence";
import { HeroVideo } from "@/components/yk/HeroVideo";
import { About } from "@/components/yk/About";
import { HomeGallery } from "@/components/yk/HomeGallery";
import { Services } from "@/components/yk/Services";
import { ContactForm } from "@/components/yk/ContactForm";
import { SEO } from "@/components/seo/SEO";

const Index = () => {
  return (
    <div className="relative bg-background text-foreground">
      <SEO
        title="Yemi Kings — Master Photographer"
        description="Portrait, editorial and wedding photography by Yemi Kings. Capturing true essence — from Lagos to the world."
      />
      <YkHeader />
      <main>
        <div className="relative">
          <HeroSequence />
          <div
            className="relative z-10"
            style={{ marginTop: "calc(var(--yk-vh) * -0.4)" }}
          >
            <HomeGallery />
          </div>
        </div>
        <About />
        <Services />
        <ContactForm />
        <HeroVideo />
      </main>
      <YkFooter />
    </div>
  );
};

export default Index;
