import { ExploreView } from "@/components/explore-view";
import { listings } from "@/lib/data";

export default function ExplorePage() {
  return <ExploreView listings={listings} />;
}
