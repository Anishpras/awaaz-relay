const productionHost = "awaaz-relay-eight.vercel.app";

export function allowedOrigin(
  request: Request,
  env: NodeJS.ProcessEnv = process.env,
) {
  const host = request.headers.get("host")?.toLowerCase();
  if (!host) return;
  if (env.VERCEL || env.VERCEL_ENV) {
    if (env.VERCEL_ENV === "production" && host === productionHost)
      return "https://" + productionHost;
    return;
  }
  if (/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) return "http://" + host;
}

// Short-lived abuse guard per warm function instance. No persistent IP logs.
export function createLimiter() {
  let window = -1;
  let total = 0;
  const counts = new Map<string, number>();
  return (request: Request, cost: number, now = Date.now()) => {
    const minute = Math.floor(now / 60000);
    if (minute !== window) {
      window = minute;
      total = 0;
      counts.clear();
    }
    const ip =
      request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";
    const used = counts.get(ip) ?? 0;
    if (used + cost > 30 || total + cost > 240) return false;
    counts.set(ip, used + cost);
    total += cost;
    return true;
  };
}
export const admit = createLimiter();
