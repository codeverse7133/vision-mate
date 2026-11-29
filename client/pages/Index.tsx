import Hero from "@/components/home/Hero";
import {
  Capabilities,
  ValueStrip,
  Workflow,
} from "@/components/home/ProductSections";
import {
  Architecture,
  DslSection,
  Security,
} from "@/components/home/PlatformSections";
import {
  FinalCta,
  FreeDeploy,
  RoadmapPreview,
} from "@/components/home/CloseSections";

export default function Index() {
  return (
    <>
      <Hero />
      <ValueStrip />
      <Workflow />
      <Capabilities />
      <DslSection />
      <Architecture />
      <Security />
      <FreeDeploy />
      <RoadmapPreview />
      <FinalCta />
    </>
  );
}
