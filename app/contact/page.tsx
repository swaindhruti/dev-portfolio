import type { Metadata } from "next";
import { preload } from "react-dom";
import { ContactForm } from "@/components/contact/contact-form";
import { MascotPanel } from "@/components/contact/mascot-panel";
import { mascotPreload } from "@/lib/motion/mascot-images";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Contact",
  description: "Tell me what you are building. I am open for freelance software and UI/UX work.",
  path: "/contact",
});

export default function ContactPage() {
  mascotPreload.forEach((src) => preload(src, { as: "image", fetchPriority: "high" }));
  return (
    <main className="talk" data-ground="dark">
      <MascotPanel />
      <ContactForm />
    </main>
  );
}
