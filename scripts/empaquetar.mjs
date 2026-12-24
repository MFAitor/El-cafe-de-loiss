import { cp, mkdir, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(raiz, "dist");

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

for (const archivo of ["index.html", "404.html"]) {
  await cp(join(raiz, archivo), join(dist, archivo));
}

for (const carpeta of ["carta", "assets", "data", "locales"]) {
  await cp(join(raiz, carpeta), join(dist, carpeta), {
    recursive: true,
    filter(origen) {
      return !origen.endsWith(".DS_Store");
    },
  });
}
