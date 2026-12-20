import { FeedApp } from "@/components/FeedApp";
import { getFeedSnapshot } from "@/lib/snapshot";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const snapshot = await getFeedSnapshot();
  return <FeedApp initial={snapshot} />;
}
