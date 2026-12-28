// Lets `node --test` import the site's TypeScript as it is written: "@/…" paths and
// imports without an extension. Only .ts files; .tsx needs a JSX compiler.
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const src = new URL("../src/", import.meta.url);

registerHooks({
  resolve(specifier, context, next) {
    const local = specifier.startsWith("@/") ? new URL(specifier.slice(2), src)
      : specifier.startsWith(".") && context.parentURL ? new URL(specifier, context.parentURL) : null;
    if (local) {
      const file = fileURLToPath(local);
      for (const path of [`${file}.ts`, `${file}/index.ts`]) if (existsSync(path)) return next(pathToFileURL(path).href, context);
    }
    return next(specifier, context);
  },
});
