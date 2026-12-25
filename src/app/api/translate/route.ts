import { relay } from "../../../server/relay";
export function POST(request: Request) {
  return relay(request, "translate");
}
