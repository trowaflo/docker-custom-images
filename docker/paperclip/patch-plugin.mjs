import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const plugin = process.argv[2];
const patches = [
  ["sandbox-cr-orchestrator.js", 'SANDBOX_VERSION = "v1alpha1"', 'SANDBOX_VERSION = "v1beta1"', 1],
  ["sandbox-cr-builder.js", '"agents.x-k8s.io/v1alpha1"', '"agents.x-k8s.io/v1beta1"', 1],
  ["plugin.js", '"agents.x-k8s.io/v1alpha1"', '"agents.x-k8s.io/v1beta1"', 2],
  // The controller reports a dead pod as Ready=False with the reason PodFailed. The plugin finds
  // that condition, then waits for a status of True, which never comes, until its timeout.
  [
    "sandbox-cr-orchestrator.js",
    'if (failedCondition?.status === "True" ||',
    'if (failedCondition?.status === "True" || failedCondition?.reason === "PodFailed" ||',
    1,
  ],
];

for (const [file, before, after, count] of patches) {
  const path = join(plugin, "dist", file);
  const parts = readFileSync(path, "utf8").split(before);
  if (parts.length - 1 !== count) {
    throw new Error(`${file}: ${parts.length - 1} occurrence(s) of ${before}, expected ${count}`);
  }
  writeFileSync(path, parts.join(after));
}
console.log(`${patches.length} patches applied to plugin-kubernetes`);
