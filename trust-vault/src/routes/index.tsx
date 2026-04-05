import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "../components/Navbar";
import { HeroSection } from "../components/HeroSection";
import { UploadSection } from "../components/UploadSection";
import { VerifySection } from "../components/VerifySection";
import { DashboardSection } from "../components/DashboardSection";
import { Footer } from "../components/Footer";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  return (
    <div className="min-h-screen" style={{ background: "var(--color-vault-bg)" }}>
      <Navbar />
      <main>
        <HeroSection />
        <UploadSection />
        <VerifySection />
        <DashboardSection />
      </main>
      <Footer />
    </div>
  );
}
