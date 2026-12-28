import { createFileRoute } from "@tanstack/react-router";
import { RatnaPage } from "@/components/ratna-app";
import { createPageHead } from "@/lib/route-meta";

export const Route = createFileRoute("/profile")({
  head: () => createPageHead("My Profile", "Preview your Ratna Matrimony demo profile."),
  component: () => <RatnaPage page="profile" />,
});
