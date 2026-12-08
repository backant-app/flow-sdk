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

  const breakpointToggle = onToggleBreakpoint ? (
    <label
      className="bfu-bp-toggle"
      title="Toggle Breakpoint"
      onClick={(e) => e.stopPropagation()}
    >
      <input
        type="checkbox"
        checked={hasBreakpoint}
        onChange={(e) => onToggleBreakpoint(node.id, e.target.checked)}
      />
      <span className="bfu-bp-dot" />
    </label>
  ) : null;

  if (renderNode) {
    return (
      <div className="bfu-custom-node-wrapper">
        {!isEntry && <Handle type="target" position={targetPos} className="bfu-handle" />}
        {breakpointToggle}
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
        {breakpointToggle}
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
