// Run in the built image, as its final user: see .github/workflows/paperclip.yml.
import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";

const load = (file) => import(pathToFileURL(join(process.env.PAPERCLIP_KUBERNETES_PLUGIN_PATH, "dist", file)));
const { buildSandboxCrManifest } = await load("sandbox-cr-builder.js");
const { createSandboxCr, waitForSandboxReady } = await load("sandbox-cr-orchestrator.js");

const sandbox = buildSandboxCrManifest({
  sandboxName: "pc-check",
  namespace: "paperclip-check",
  labels: { "paperclip.io/managed-by": "paperclip-k8s-plugin" },
  image: "registry.invalid/agent@sha256:0",
  envSecretName: "pc-check-env",
  serviceAccountName: "paperclip-tenant-sa",
  runtimeClassName: "gvisor",
  resources: {},
});

const clients = (conditions, calls = []) => ({
  custom: {
    getNamespacedCustomObject: async (request) => (calls.push(request), { status: { conditions } }),
    createNamespacedCustomObject: async (request) => (calls.push(request), { metadata: { uid: "1" } }),
  },
});
const wait = (conditions) =>
  waitForSandboxReady(clients(conditions), "paperclip-check", "pc-check", { timeoutMs: 200, pollMs: 20 });

test("the manifest entry point loads", async () => {
  const manifest = (await load("manifest.js")).default;
  assert.equal(manifest.id, "paperclip.kubernetes-sandbox-provider");
});

test("a sandbox keeps the agent locked in", () => {
  const { podTemplate } = sandbox.spec;
  const [agent] = podTemplate.spec.containers;
  assert.equal(sandbox.apiVersion, "agents.x-k8s.io/v1beta1");
  assert.equal(podTemplate.spec.runtimeClassName, "gvisor");
  assert.equal(podTemplate.spec.automountServiceAccountToken, false);
  assert.equal(podTemplate.spec.securityContext.runAsNonRoot, true);
  assert.equal(agent.securityContext.readOnlyRootFilesystem, true);
  assert.deepEqual(agent.securityContext.capabilities.drop, ["ALL"]);
  assert.ok(podTemplate.spec.volumes.every((volume) => volume.emptyDir));
});

test("requests go to v1beta1", async () => {
  const calls = [];
  await createSandboxCr(clients([], calls), "paperclip-check", sandbox);
  assert.deepEqual(calls.map(({ group, version }) => [group, version]), [["agents.x-k8s.io", "v1beta1"]]);
});

test("a ready sandbox is accepted", async () => {
  await wait([{ type: "Ready", status: "True", reason: "DependenciesReady" }]);
});

test("a failed pod is reported at once", async () => {
  const failed = [{ type: "Ready", status: "False", reason: "PodFailed", message: "Pod failed" }];
  await assert.rejects(wait(failed), /failed: PodFailed — Pod failed/);
});

test("a starting pod is waited for, until the timeout", async () => {
  const starting = [{ type: "Ready", status: "False", reason: "DependenciesNotReady" }];
  await assert.rejects(wait(starting), { name: "SandboxCrTimeoutError" });
});
