import { createFileRoute } from "@tanstack/react-router";
import { RatnaPage } from "@/components/ratna-app";
import { createPageHead } from "@/lib/route-meta";

export const Route = createFileRoute("/")({
  head: () => createPageHead("Home", "Thoughtful introductions for meaningful, lifelong relationships.", "/ratna-happy-beginnings.webp"),
  component: Index,
});

function Index() {
  return <RatnaPage page="home" />;
}
