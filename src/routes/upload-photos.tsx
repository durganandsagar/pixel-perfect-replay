import { createFileRoute } from "@tanstack/react-router";
import { RatnaPage } from "@/components/ratna-app";
import { createPageHead } from "@/lib/route-meta";

export const Route = createFileRoute("/upload-photos")({
  head: () => createPageHead("Upload Photos", "Choose a profile photo for this browser session."),
  component: () => <RatnaPage page="photos" />,
});
