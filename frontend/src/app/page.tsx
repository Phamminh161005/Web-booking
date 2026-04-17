import Banner from "@/components/user/Banner";
import HomeTabs from "@/components/user/HomeTabs/page";
import DestinationSection from "@/components/user/DestinationSection/DestinationSection";
import FeaturedTours from "@/components/user/FeaturedTours";
import AgentSection from "@/components/user/AgentSection/page";
import Header from "@/components/user/Header/page";
import Footer from "@/components/user/Footer";

export default function HomePage() {
  return (
    <>
      <Header />
      <Banner />

      <HomeTabs />

      <DestinationSection />

      <FeaturedTours />

      <AgentSection />
      <Footer />
    </>
  );
}
