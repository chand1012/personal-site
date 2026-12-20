// Probe the server event loop independently of Redis and external APIs.
export const dynamic = "force-dynamic";

export function GET() {
  return new Response(null, { status: 204 });
}
