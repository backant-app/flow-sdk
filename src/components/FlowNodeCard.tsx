import React from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { FlowNodeData } from "../layout/dagre-layout.js";
import type { FlowNodeRenderContext } from "../types.js";

export interface FlowNodeCardData extends FlowNodeData {
  direction?: "TB" | "LR";
  hasBreakpoint?: boolean;
  onToggleBreakpoint?: (nodeId: string, enabled: boolean) => void;
  renderNode?: (ctx: FlowNodeRenderContext) => React.ReactNode;
}

export function FlowNodeCard({ data, selected }: NodeProps) {
  const {
    node,
    isEntry,
    trace,
    direction = "TB",
    hasBreakpoint = false,
    onToggleBreakpoint,
    renderNode,
  } = data as FlowNodeCardData;
  const targetPos = direction === "LR" ? Position.Left : Position.Top;
  const sourcePos = direction === "LR" ? Position.Right : Position.Bottom;

  if (renderNode) {
    return (
      <div className="bfu-custom-node-wrapper">
        {!isEntry && <Handle type="target" position={targetPos} className="bfu-handle" />}
        {hasBreakpoint && <span className="bfu-bp-indicator" title="Breakpoint active" />}
        {renderNode({ node, trace, isEntry, selected: Boolean(selected) })}
        <Handle type="source" position={sourcePos} className="bfu-handle" />
      </div>
    );
  }

  const title = node.label || node.name || node.nodeName || node.id;
  const status = trace?.status ?? "idle";

  return (
    <div
      className={`bfu-node bfu-node--${status} ${selected ? "bfu-node--selected" : ""}`}
    >
      {!isEntry && <Handle type="target" position={targetPos} className="bfu-handle" />}

      <div className="bfu-node-header">
        {hasBreakpoint && <span className="bfu-bp-indicator" title="Breakpoint active" />}
        <span className="bfu-node-type">{node.type}</span>
        {isEntry && <span className="bfu-badge bfu-badge--entry">ENTRY</span>}
        {status !== "idle" && (
          <span className={`bfu-badge bfu-badge--${status}`}>
            {status}
            {typeof trace?.durationMs === "number" ? ` (${trace.durationMs}ms)` : ""}
          </span>
        )}
      </div>

      <div className="bfu-node-title" title={String(title)}>
        {String(title)}
      </div>

      {node.description && (
        <div className="bfu-node-desc" title={node.description}>
          {node.description}
        </div>
      )}

      <Handle type="source" position={sourcePos} className="bfu-handle" />
    </div>
  );
}
