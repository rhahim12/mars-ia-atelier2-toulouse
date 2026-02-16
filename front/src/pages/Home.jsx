import React from "react";
import HeroSection from "../component/landing/HeroSection";
import ConceptSection from "../component/landing/ConceptSection";
import CompetitionPreview from "../component/landing/CompetitionPreview";
import ProjectGoals from "../component/landing/ProjectGoals";
import SelectionFormat from "../component/landing/SelectionFormat";
import AgendaPreview from "../component/landing/AgendaPreview"; 
import PartnersSection from "../component/landing/PartnersSection";
import Footer from "../component/layout/Footer";
import SectionJury from "../component/landing/SectionJury";
// Plus tard, on importera les autres sections ici :
// Plus tard, on importera les autres sections ici :  
// import ConceptSection from "../components/landing/ConceptSection";
// import Navbar from "../components/layout/Navbar";

export default function Home() {
  return (
    <main className="bg-transparent min-h-screen text-white relative z-10">
      {/* On ajoutera la Navbar ici plus tard */}
      
      <HeroSection />

      {/* Les futures sections viendront s'empiler ici : */}
      <CompetitionPreview />
      <ProjectGoals />
      <SelectionFormat />
      <AgendaPreview />
      <SectionJury />
      <ConceptSection />
      <PartnersSection />
      {/* <ProgrammingSection /> */}
      <Footer />
    </main>
  );
} 
