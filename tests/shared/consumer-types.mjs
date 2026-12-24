import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { runNode } from "./core-candidate.mjs";

const resolutions = ["NodeNext", "Bundler"];

function consumerOptions(resolution) {
  return {
    target: "ES2022", lib: ["ES2022"], types: [], strict: true, skipLibCheck: false,
    exactOptionalPropertyTypes: true, noUncheckedIndexedAccess: true,
    noUnusedLocals: true, noUnusedParameters: true, verbatimModuleSyntax: true,
    module: resolution === "NodeNext" ? "NodeNext" : "ESNext", moduleResolution: resolution,
  };
}

async function writeSources(consumer, sources) {
  for (const [name, source] of Object.entries(sources)) {
    await writeFile(join(consumer, name), source);
  }
}

async function checkCompiler(consumer, options, files, label) {
  const compiler = createRequire(import.meta.url).resolve("typescript/bin/tsc");
  const project = join(consumer, "tsconfig.json");

  await writeFile(project, JSON.stringify({ compilerOptions: options, files }));
  const checked = runNode([compiler, "--project", project, "--pretty", "false"], consumer);

  assert.equal(checked.status, 0, `${label}\n${checked.stdout}\n${checked.stderr}`);
}

export async function checkConsumerTypes(consumer, sources, additionalOptions = {}) {
  await writeSources(consumer, sources);

  for (const resolution of resolutions) {
    await checkCompiler(consumer, { ...consumerOptions(resolution), ...additionalOptions, noEmit: true },
      Object.keys(sources), resolution);
  }
}

export async function checkConsumerDeclarations(consumer, sources, downstream) {
  await writeSources(consumer, sources);

  for (const resolution of resolutions) {
    const options = consumerOptions(resolution);
    const outDir = `declarations-${resolution.toLowerCase()}`;

    await checkCompiler(consumer, { ...options, declaration: true, emitDeclarationOnly: true, outDir },
      Object.keys(sources), `${resolution} declaration emission`);

    for (const name of Object.keys(sources)) {
      const declaration = await readFile(join(consumer, outDir, name.replace(/\.ts$/u, ".d.ts")), "utf8");

      assert.doesNotMatch(declaration, /node_modules|[/\\]dist[/\\]/u, `${resolution} ${name} refers to package internals`);
    }

    await writeFile(join(consumer, "downstream.ts"), downstream(outDir));
    await checkCompiler(consumer, { ...options, noEmit: true }, ["downstream.ts"], `${resolution} downstream declarations`);
  }
}
