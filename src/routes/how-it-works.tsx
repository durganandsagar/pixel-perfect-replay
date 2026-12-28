import { createFileRoute } from "@tanstack/react-router";
import { RatnaPage } from "@/components/ratna-app";
import { createPageHead } from "@/lib/route-meta";

export const Route = createFileRoute("/how-it-works")({
  head: () => createPageHead("How It Works", "Explore the simple steps in the Ratna Matrimony demo journey."),
  component: () => <RatnaPage page="how" />,
});
