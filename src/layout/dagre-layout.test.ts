import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildFlowGraph } from "./dagre-layout.js";
import type { FlowDefinition } from "../types.js";

describe("buildFlowGraph", () => {
  it("converts FlowDefinition into positioned nodes and edges with trace metadata", () => {
    const flow: FlowDefinition = {
      entry: "start",
      nodes: {
        start: {
          id: "start",
          type: "trigger",
          name: "HTTP Trigger",
          next: [{ nodeId: "validate" }, { nodeId: "missing" }],
        },
        validate: {
          id: "validate",
          type: "action",
          name: "Validate Input",
          next: { nodeId: "charge" },
        },
        charge: {
          id: "charge",
          type: "http",
          name: "Charge Card",
        },
      },
    };

    const { nodes, edges } = buildFlowGraph(flow, {
      start: { nodeId: "start", status: "completed", durationMs: 12 },
      validate: { nodeId: "validate", status: "running" },
    });

    assert.equal(nodes.length, 3);
    assert.equal(edges.length, 2);

    const startNode = nodes.find((n) => n.id === "start");
    if (!startNode) throw new Error("startNode not found");
    assert.equal(startNode.data.isEntry, true);
    assert.equal(startNode.data.trace?.status, "completed");

    const runningEdge = edges.find((e) => e.source === "validate" && e.target === "charge");
    if (!runningEdge) throw new Error("runningEdge not found");
    assert.equal(runningEdge.animated, true);
  });
});
