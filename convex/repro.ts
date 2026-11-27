import { WorkflowManager, getStatus, vWorkflowId } from "@convex-dev/workflow";
import { v } from "convex/values";
import { components, internal } from "./_generated/api";
import { internalMutation, mutation, query } from "./_generated/server";

const workflow = new WorkflowManager(components.workflow);

export const step = internalMutation({
  args: { name: v.string() },
  handler: async (ctx, { name }) => {
    await ctx.db.insert("stepRuns", { name });
    // The injected fault makes the step's scheduled `complete` throw.
    return name === "first" ? "LOSE_COMPLETE" : "ok";
  },
});

export const flow = workflow.define({ args: {} }).handler(async (step): Promise<void> => {
  await step.runMutation(internal.repro.step, { name: "first" });
  await step.runMutation(internal.repro.step, { name: "second" });
});

export const start = mutation({
  args: {},
  handler: async (ctx) => workflow.start(ctx, internal.repro.flow, {}),
});

export const inspect = query({
  args: { workflowId: vWorkflowId },
  handler: async (ctx, { workflowId }) => ({
    workflow: await getStatus(ctx, components.workflow, workflowId),
    stepRuns: (await ctx.db.query("stepRuns").collect()).map((r) => r.name),
  }),
});
