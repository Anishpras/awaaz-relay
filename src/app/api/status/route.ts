import { configuredKey } from "../../../server/relay";
export function GET(request: Request) {
  return Response.json(
    { ready: Boolean(configuredKey(request)) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
