import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
export default defineSchema({ stepRuns: defineTable({ name: v.string() }) });
