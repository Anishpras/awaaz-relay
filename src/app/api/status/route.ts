import { capabilities } from "../../../server/agents";
import { configuredKey } from "../../../server/relay";
export function GET(request: Request) {
  return Response.json(
    {
      ready: Boolean(configuredKey(request)),
      ...(configuredKey(request) ? capabilities() : {}),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
