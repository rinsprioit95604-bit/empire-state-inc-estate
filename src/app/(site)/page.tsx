import { Suspense } from "react";
import { Hero } from "@/components/home/Hero";
import { ConstructionExperience } from "@/components/home/ConstructionExperience";
import {
  FaqSection, FeaturedProjects, FinalCta, ProcessSection, ServiceAreas, ServicesSection, Testimonials, TrustIntro, WhyChooseUs,
} from "@/components/home/Sections";
import { EstimateForm } from "@/components/forms/EstimateForm";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Home Construction & Remodeling in Indianapolis, Carmel, Fishers & Noblesville",
  description:
    "Empire State Inc. builds new homes and remodels kitchens, bathrooms, basements and whole homes across central Indiana. Request a free, no-obligation estimate.",
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustIntro />
      <ServicesSection />
      <FeaturedProjects />
      <ConstructionExperience />
      <WhyChooseUs />
      <ProcessSection />
      <ServiceAreas />
      <Suspense fallback={null}>
        <Testimonials />
      </Suspense>
      <section id="estimate" className="bg-warm py-24 md:py-32" aria-labelledby="home-estimate-title">
        <div className="container-x grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="dimension">Free estimate</p>
            <h2 id="home-estimate-title" className="t-h2 mt-5">Tell us about your project.</h2>
            <p className="mt-5 text-stone-dark">
              Four short steps. You&apos;ll get an inquiry ID right away, and our team will contact you to schedule a consultation.
            </p>
          </div>
          <div className="md:col-span-8">
            <Suspense fallback={<div className="h-[32rem] rounded-sm border border-line bg-white" />}>
              <EstimateForm compact />
            </Suspense>
          </div>
        </div>
      </section>
      <FaqSection />
      <FinalCta />
    </>
  );
}
