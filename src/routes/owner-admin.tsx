import { createFileRoute, redirect } from "@tanstack/react-router";

// Old dashboard address; the dashboard now lives at /admin.
export const Route = createFileRoute("/owner-admin")({
  beforeLoad: () => {
    throw redirect({ to: "/admin", replace: true });
  },
});
