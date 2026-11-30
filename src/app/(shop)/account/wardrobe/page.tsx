import { products, looks } from "@/lib/mock-data";
import { WardrobePanel } from "@/components/account/WardrobePanel";

export default function WardrobePage() {
  return <WardrobePanel allProducts={products} allLooks={looks} />;
}
