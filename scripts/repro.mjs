import { execFileSync, spawn } from "node:child_process";
import { ConvexHttpClient } from "convex/browser";
import { anyApi as api } from "convex/server";

const WATCH_MS = Number(process.env.WATCH_MS ?? 8 * 60_000);
const env = { ...process.env, CONVEX_AGENT_MODE: "anonymous" };
const dev = spawn("npx", ["convex", "dev", "--typecheck", "disable"], { env, stdio: ["ignore", "pipe", "pipe"], detached: true });
process.on("exit", () => { try { process.kill(-dev.pid, "SIGTERM"); } catch {} });
await new Promise((resolve, reject) => {
  const onData = (c) => String(c).includes("Convex functions ready") && resolve();
  dev.stdout.on("data", onData); dev.stderr.on("data", onData);
  dev.on("exit", (code) => reject(new Error(`convex dev exited (${code})`)));
});
const convex = (...args) => execFileSync("npx", ["convex", ...args], { env, encoding: "utf8" }).trim();

const client = new ConvexHttpClient("http://127.0.0.1:3210");
const workflowId = await client.mutation(api.repro.start, {});
const startedAt = Date.now();
while (Date.now() - startedAt < WATCH_MS) {
  await new Promise((r) => setTimeout(r, 30_000));
  const state = await client.query(api.repro.inspect, { workflowId });
  console.log(`t+${((Date.now() - startedAt) / 60_000).toFixed(1)}min`, JSON.stringify(state));
}
console.log("\ndead letters:", convex("run", "--component", "workflow/workpool", "deadLetter:list", "{}"));
console.log("\nworkpool scheduled functions:");
console.log(convex("data", "--component", "workflow/workpool", "_scheduled_functions", "--format", "jsonLines")
  .split("\n").map((l) => JSON.parse(l))
  .filter((f) => /worker|complete|recover/.test(f.name))
  .map((f) => `  ${new Date(f.scheduledTime).toISOString()} ${f.name} ${f.state.kind}${f.state.error ? `: ${f.state.error.split("\n")[0]}` : ""}`)
  .join("\n"));
