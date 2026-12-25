import type { Metadata } from "next";
import { preload } from "react-dom";
import { AboutCards } from "@/components/home/about-cards";
import { Hello } from "@/components/home/hello";
import { Hero } from "@/components/home/hero";
import { HomeMotion } from "@/components/home/home-motion";
import { SelectedWork } from "@/components/home/selected-work";
import { site } from "@/data/site";
import { mascotPreload } from "@/lib/motion/mascot-images";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ description: site.description, path: "/" });

export default function HomePage() {
  mascotPreload.forEach((src) => preload(src, { as: "image", fetchPriority: "high" }));
  return (
    <HomeMotion>
      <div className="light">
        <div className="bgl gr">
          <div className="grain" />
        </div>
        <Hero />
        <AboutCards />
      </div>
      <SelectedWork />
      <Hello />
    </HomeMotion>
  );
}
