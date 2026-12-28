import { createFileRoute, Outlet, useLocation } from "@tanstack/react-router";
import { z } from "zod";
import { RatnaPage } from "@/components/ratna-app";
import { createPageHead } from "@/lib/route-meta";

const matchSearch = z.object({
  gender: z.string().optional(),
  minAge: z.coerce.number().default(22).catch(22),
  maxAge: z.coerce.number().default(36).catch(36),
  religion: z.string().optional(),
  community: z.string().optional(),
  location: z.string().optional(),
});

export const Route = createFileRoute("/matches")({
  validateSearch: matchSearch,
  head: () => createPageHead("My Matches", "Browse and filter fictional profiles in the Ratna Matrimony demo."),
  component: MatchesRoute,
});

function MatchesRoute() {
  const filters = Route.useSearch();
  const { pathname } = useLocation();
  // This route owns the child /matches/$profileId route, so hand off to it.
  if (pathname !== "/matches") return <Outlet />;
  return <RatnaPage page="matches" filters={filters} />;
}
