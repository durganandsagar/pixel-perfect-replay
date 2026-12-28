import { createFileRoute } from "@tanstack/react-router";
import { RatnaPage } from "@/components/ratna-app";
import { createPageHead } from "@/lib/route-meta";

export const Route = createFileRoute("/about")({
  head: () => createPageHead("About Us", "Learn about Ratna Matrimony and our thoughtful approach to family-minded matchmaking."),
  component: () => <RatnaPage page="about" />,
});
