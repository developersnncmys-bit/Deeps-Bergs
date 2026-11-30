import { creators, getCurrentCreatorHandle } from "@/lib/mock-data/creators";
import { CreatorDashboard } from "@/components/creators/CreatorDashboard";

export const metadata = {
  title: "Creator Dashboard · Deeps & Bergs",
};

export default function CreatorDashboardPage() {
  const handle = getCurrentCreatorHandle();
  const creator = creators.find((c) => c.handle === handle) ?? creators[0];
  return <CreatorDashboard creator={creator} />;
}
