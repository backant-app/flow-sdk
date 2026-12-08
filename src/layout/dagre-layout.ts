import dagre from "@dagrejs/dagre";
import type { Edge, Node } from "@xyflow/react";
import type { FlowDefinition, FlowNextRef, FlowNodeDSL, FlowNodeTraceEntry } from "../types.js";

export interface FlowNodeData extends Record<string, unknown> {
  node: FlowNodeDSL;
  isEntry: boolean;
  trace?: FlowNodeTraceEntry;
}

const NODE_WIDTH = 240;
const NODE_HEIGHT = 76;

function extractTargets(next?: FlowNextRef | FlowNextRef[]): string[] {
  if (!next) return [];
  const list = Array.isArray(next) ? next : [next];
  return list.map((ref) => ref?.nodeId).filter((id): id is string => typeof id === "string" && id.length > 0);
}

/**
 * Converts a Backant FlowDefinition into positioned React Flow nodes and edges
 * using Dagre auto-layout.
 */
export function buildFlowGraph(
  flow: FlowDefinition,
  traces?: Record<string, FlowNodeTraceEntry>,
  direction: "TB" | "LR" = "TB",
): { nodes: Node<FlowNodeData>[]; edges: Edge[] } {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: direction, nodesep: 48, ranksep: 64 });

  const nodeIds = Object.keys(flow.nodes ?? {});
  const edges: Edge[] = [];

  for (const id of nodeIds) {
    g.setNode(id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  }

  for (const id of nodeIds) {
    const node = flow.nodes[id];
    const targets = extractTargets(node.next);
    for (const targetId of targets) {
      if (!flow.nodes[targetId]) continue;
      const edgeId = `${id}->${targetId}`;
      g.setEdge(id, targetId);
      edges.push({
        id: edgeId,
        source: id,
        target: targetId,
        type: "smoothstep",
        animated: traces?.[id]?.status === "running",
      });
    }
  }

  dagre.layout(g);

  const nodes: Node<FlowNodeData>[] = nodeIds.map((id) => {
    const pos = g.node(id);
    const node = flow.nodes[id];
    return {
      id,
      type: "backantFlowNode",
      position: {
        x: (pos?.x ?? 0) - NODE_WIDTH / 2,
        y: (pos?.y ?? 0) - NODE_HEIGHT / 2,
      },
      data: {
        node,
        isEntry: flow.entry === id,
        trace: traces?.[id],
      },
    };
  });

  return { nodes, edges };
}
