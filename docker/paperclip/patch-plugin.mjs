import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const plugin = process.argv[2];
const expected = {
  "sandbox-cr-orchestrator.js": ['SANDBOX_VERSION = "v1alpha1"', 1],
  "sandbox-cr-builder.js": ['"agents.x-k8s.io/v1alpha1"', 1],
  "plugin.js": ['"agents.x-k8s.io/v1alpha1"', 2],
};

for (const [file, [text, count]] of Object.entries(expected)) {
  const path = join(plugin, "dist", file);
  const parts = readFileSync(path, "utf8").split(text);
  if (parts.length - 1 !== count) {
    throw new Error(`${file}: ${parts.length - 1} occurrence(s) of ${text}, expected ${count}`);
  }
  writeFileSync(path, parts.join(text.replace("v1alpha1", "v1beta1")));
}

// Loading the modules proves that the patched files and their dependencies resolve.
const { buildSandboxCrManifest } = await import(pathToFileURL(join(plugin, "dist/sandbox-cr-builder.js")));
await import(pathToFileURL(join(plugin, "dist/plugin.js")));
const { apiVersion } = buildSandboxCrManifest({ sandboxName: "check", namespace: "check", labels: {}, resources: {} });
if (apiVersion !== "agents.x-k8s.io/v1beta1") throw new Error(`unexpected apiVersion ${apiVersion}`);
console.log(`plugin-kubernetes uses ${apiVersion}`);
