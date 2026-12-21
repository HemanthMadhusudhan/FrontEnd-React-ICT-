import { cp, writeFile } from "node:fs/promises";
import path from "node:path";

await cp(new URL("../assets/", import.meta.url), new URL("../dist/assets/", import.meta.url), {
  recursive: true,
  filter: (src) => !src.split(path.sep).includes("alliance-gallery"),
});

await writeFile(
  new URL("../dist/_redirects", import.meta.url),
  "/*  /index.html  200\n",
  "utf8",
);
