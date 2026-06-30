import AboutUs from "@/components/home/AboutUs";
import BecomeASeller from "@/components/home/BecomeASeller";
import FeaturedStores from "@/components/home/FeaturedStores";
import HomeCategories from "@/components/home/HomeCategories";
import OurServices from "@/components/home/OurServices";

export default function Home() {
  return (
    <main className="min-h-screen bg-bg">
      <HomeCategories />
      <FeaturedStores />
      <AboutUs />
      <OurServices />
      <BecomeASeller />
    </main>
  );
}
