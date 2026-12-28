import { createFileRoute } from "@tanstack/react-router";
import { RatnaPage } from "@/components/ratna-app";
import { createPageHead } from "@/lib/route-meta";

export const Route = createFileRoute("/messages")({
  head: () => createPageHead("Messages", "Explore the demo messaging area; no real messages are sent."),
  component: () => <RatnaPage page="messages" />,
});
