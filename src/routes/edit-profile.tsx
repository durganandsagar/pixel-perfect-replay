import { createFileRoute } from "@tanstack/react-router";
import { RatnaPage } from "@/components/ratna-app";
import { createPageHead } from "@/lib/route-meta";

export const Route = createFileRoute("/edit-profile")({
  head: () => createPageHead("Edit Profile", "Edit your local Ratna Matrimony demo profile."),
  component: () => <RatnaPage page="edit-profile" />,
});
