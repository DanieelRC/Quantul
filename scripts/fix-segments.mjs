// Next 16.5 en Windows escribe los segmentos de prefetch de la exportación estática como
// carpetas (__next.unidad/$d$n/__PAGE__.txt) en vez de archivos con puntos
// (__next.unidad.$d$n.__PAGE__.txt), porque usa "\" en las rutas. En Linux (Vercel) no pasa.
// Este paso aplana esas carpetas para que el sitio funcione igual al construirlo en Windows.
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve("out");

function flatten(dir, prefix, destDir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const name = `${prefix}.${entry.name}`;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) flatten(full, name, destDir);
    else fs.renameSync(full, path.join(destDir, name));
  }
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (!entry.isDirectory()) continue;
    if (entry.name.startsWith("__next.")) {
      flatten(full, entry.name, dir);
      fs.rmSync(full, { recursive: true, force: true });
    } else {
      walk(full);
    }
  }
}

if (fs.existsSync(OUT)) walk(OUT);
