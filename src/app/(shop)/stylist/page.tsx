import type { Metadata } from "next";
import { StylistClient } from "@/components/stylist/StylistClient";

export const metadata: Metadata = {
  title: "AI Personal Stylist · Deeps & Bergs",
  description:
    "Tell us the occasion, budget and style. Get three complete looks from the catalogue — mixing buy and rent — with reasons for every piece.",
};

export default function StylistPage() {
  return <StylistClient />;
}
