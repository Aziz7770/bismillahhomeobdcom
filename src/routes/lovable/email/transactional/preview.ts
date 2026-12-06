import { createFileRoute } from "@tanstack/react-router";

// Placeholder kept so the generated route tree stays valid. The email preview feature was removed;
// this path now just answers 404.
export const Route = createFileRoute("/lovable/email/transactional/preview")({
  server: {
    handlers: {
      POST: async () => new Response(null, { status: 404 }),
    },
  },
});
