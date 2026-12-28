import { createFileRoute } from "@tanstack/react-router";
import { RatnaPage } from "@/components/ratna-app";
import { createPageHead } from "@/lib/route-meta";

export const Route = createFileRoute("/contact")({
  head: () => createPageHead("Contact Us", "Send a simulated message to the Ratna Matrimony demo team."),
  component: () => <RatnaPage page="contact" />,
});
