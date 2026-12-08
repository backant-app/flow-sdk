import React, { useEffect, useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type Node,
} from "@xyflow/react";
import { buildFlowGraph, type FlowNodeData } from "../layout/dagre-layout.js";
import type { BackantFlowViewerProps, NodeTestResult } from "../types.js";
import { FlowNodeCard } from "./FlowNodeCard.js";
import { InspectorOverlay } from "./NodeInspector.js";
import { ExecutionPanel } from "./ExecutionPanel.js";

const nodeTypes = {
  backantFlowNode: FlowNodeCard,
};

export function BackantFlowViewer({
  flow,
  traces,
  renderNode,
  nodeParamSchemas,
  onRunNode,
  breakpoints = [],
  onToggleBreakpoint,
  theme = "dark",
  direction = "TB",
  fullscreen = true,
  className = "",
}: BackantFlowViewerProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [history, setHistory] = useState<NodeTestResult[]>([]);
  const [panelOpen, setPanelOpen] = useState(false);

  const hasTraces = Boolean(traces && Object.keys(traces).length > 0);
  useEffect(() => {
    if (hasTraces) setPanelOpen(true);
  }, [hasTraces]);

  const { nodes, edges } = useMemo(() => {
    const graph = buildFlowGraph(flow, traces, direction);
    return {
      edges: graph.edges,
      nodes: graph.nodes.map((n) => ({
        ...n,
        data: {
          ...n.data,
          direction,
          hasBreakpoint: breakpoints.includes(n.id),
          onToggleBreakpoint,
          renderNode,
        },
      })),
    };
  }, [flow, traces, direction, breakpoints, onToggleBreakpoint, renderNode]);

  const selectedNode = selectedNodeId ? flow.nodes[selectedNodeId] ?? null : null;
  const selectedTrace = selectedNodeId ? traces?.[selectedNodeId] : undefined;

  const handleTestResult = (_nodeId: string, result: NodeTestResult) => {
    setHistory((prev) => [result, ...prev]);
    setPanelOpen(true);
  };

  return (
    <div
      className={`bfu-root bfu-theme-${theme} ${fullscreen ? "bfu-fullscreen" : ""} ${className}`}
    >
      <div className="bfu-canvas-wrap">
        <div className="bfu-canvas">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            nodesDraggable={false}
            nodesConnectable={false}
            elementsSelectable={true}
            fitView
            onNodeClick={(_event, node: Node<FlowNodeData>) => {
              setSelectedNodeId(node.id);
            }}
            onPaneClick={() => setSelectedNodeId(null)}
          >
            <Background />
            <Controls showInteractive={false} />
            <MiniMap />
          </ReactFlow>
        </div>

        <InspectorOverlay
          node={selectedNode}
          trace={selectedTrace}
          paramSchema={selectedNodeId ? nodeParamSchemas?.[selectedNodeId] : undefined}
          hasBreakpoint={selectedNodeId ? breakpoints.includes(selectedNodeId) : false}
          onToggleBreakpoint={onToggleBreakpoint}
          onClose={() => setSelectedNodeId(null)}
          onRunNode={onRunNode}
          onTestResult={handleTestResult}
        />
      </div>

      <ExecutionPanel
        flow={flow}
        traces={traces}
        selectedNodeId={selectedNodeId}
        onSelectNode={(id) => setSelectedNodeId(id)}
        history={history}
        isOpen={panelOpen}
        onToggleOpen={() => setPanelOpen((o) => !o)}
      />
    </div>
  );
}
