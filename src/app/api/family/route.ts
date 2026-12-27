import { family } from "../../../server/agents";
export function POST(request: Request) {
  return family(request);
}
