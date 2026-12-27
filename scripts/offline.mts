import { readFile, writeFile } from "node:fs/promises";
const html = await readFile(".next/server/app/app.html", "utf8");
const files = new Set(html.match(/\/_next\/static\/[\w./-]+\.(?:js|css)/g));
if (
  ![...files].some((path) => path.endsWith(".js")) ||
  ![...files].some((path) => path.endsWith(".css"))
)
  throw Error("No conversation bundle found");
const shell = [
  "/app",
  "/manifest.webmanifest",
  "/awaaz-192.png",
  "/awaaz-512.png",
  "/awaaz-180.png",
  ...files,
];
const id = (await readFile(".next/BUILD_ID", "utf8")).trim();
const worker = await readFile("dist/worker/offline.js", "utf8");
await writeFile(
  "public/sw.js",
  "const shellVersion=" +
    JSON.stringify(id) +
    ",shellFiles=" +
    JSON.stringify(shell) +
    ";\n" +
    worker,
);
