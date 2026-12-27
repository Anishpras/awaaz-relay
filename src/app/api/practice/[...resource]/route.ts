import { session } from "../../../../server/agents";
export function GET(request: Request) {
  return session(request);
}
