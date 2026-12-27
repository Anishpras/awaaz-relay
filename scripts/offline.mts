import { readFile, writeFile } from "node:fs/promises";
const worker = await readFile("dist/worker/offline.js", "utf8");
await writeFile(
  "public/sw.js",
  "const shellVersion=" + JSON.stringify(String(Date.now())) + ";\n" + worker,
);
