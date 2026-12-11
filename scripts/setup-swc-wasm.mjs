// Windows Smart App Control blocks Next.js's native SWC compiler (.node file),
// so Next falls back to the WebAssembly build. Two Next.js 16.5.1 issues with
// that fallback are fixed here after every `npm install`:
//
// 1. Next only finds the wasm build in node_modules/next/wasm/@next/swc-wasm-nodejs,
//    so copy it there.
// 2. Next passes `color: true/false` and `undefined` fields to codeFrameColumns,
//    but the wasm build expects color "Error" / "None" and no undefined values.
//    Without this, every dev error message is replaced by "invalid type:
//    boolean `false`, expected enum CodeFrameColorMode" or "unit value, expected usize".
//
// Safe to delete this script (and the postinstall entry) once Smart App Control
// is off or Next.js fixes the wasm fallback.
import { cpSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);

function copyWasm() {
  const src = path.dirname(require.resolve("@next/swc-wasm-nodejs/package.json"));
  const nextDir = path.dirname(require.resolve("next/package.json"));
  const dest = path.join(nextDir, "wasm", "@next", "swc-wasm-nodejs");
  if (!existsSync(path.join(dest, "wasm.js"))) {
    cpSync(src, dest, { recursive: true });
    console.log(`Copied SWC wasm to ${dest}`);
  }
}

function patchCodeFrameColor() {
  const file = path.join(
    path.dirname(require.resolve("next/package.json")),
    "dist/build/swc/index.js",
  );
  const marker = "/* bee: wasm codeframe fix v2 */";
  const original =
    "return rawBindings.codeFrameColumns(Buffer.from(source), location, options);";
  // Remove an older version of this patch before applying the current one.
  const source = readFileSync(file, "utf8").replace(
    /\/\* bee: wasm [^*]*\*\/[^\n]*\n\s*/g,
    "",
  );
  if (!source.includes(original)) {
    console.warn("setup-swc-wasm: codeFrameColumns not found, fix skipped");
    return;
  }
  if (readFileSync(file, "utf8").includes(marker)) return;
  const patched = source.replace(
    original,
    `${marker} location = JSON.parse(JSON.stringify(location)); options = JSON.parse(JSON.stringify(options ?? {})); if (typeof options.color === "boolean") options.color = options.color ? "Error" : "None";
            ${original}`,
  );
  writeFileSync(file, patched);
  console.log("Patched Next.js wasm codeFrameColumns color option");
}

for (const step of [copyWasm, patchCodeFrameColor]) {
  try {
    step();
  } catch (err) {
    console.warn(`setup-swc-wasm: ${step.name} skipped:`, err.message);
  }
}
