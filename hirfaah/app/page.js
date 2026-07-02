import { Suspense } from "react";
import AboutUs from "@/components/home/AboutUs";
import BecomeASeller from "@/components/home/BecomeASeller";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import FeaturedStores from "@/components/home/FeaturedStores";
import HeroCarousel from "@/components/home/HeroCarousel";
import HomeCategories from "@/components/home/HomeCategories";
import OurServices from "@/components/home/OurServices";
import {
  CategoriesSkeleton,
  ProductsSkeleton,
  StoresSkeleton,
} from "@/components/home/SectionSkeletons";

export default function Home() {
  return (
    <main className="min-h-screen bg-bg">
      <HeroCarousel />
      <Suspense fallback={<CategoriesSkeleton />}>
        <HomeCategories />
      </Suspense>
      <Suspense fallback={<ProductsSkeleton />}>
        <FeaturedProducts />
      </Suspense>
      <Suspense fallback={<StoresSkeleton />}>
        <FeaturedStores />
      </Suspense>
      <AboutUs />
      <OurServices />
      <BecomeASeller />
    </main>
  );
}
