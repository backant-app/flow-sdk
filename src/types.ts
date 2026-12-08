import type { ReactNode } from "react";

export interface FlowNextRef {
  nodeId: string;
}

export interface FlowNodeDSL {
  id: string;
  type: string;
  name?: string;
  label?: string;
  nodeName?: string;
  description?: string;
  next?: FlowNextRef | FlowNextRef[];
  [key: string]: unknown;
}

export interface FlowDefinition {
  entry: string;
  nodes: Record<string, FlowNodeDSL>;
  inputSchema?: Record<string, unknown>;
  outputMapping?: Record<string, unknown>;
}

export type FlowNodeTraceStatus =
  | "idle"
  | "running"
  | "completed"
  | "paused"
  | "failed"
  | "skipped";

export interface FlowNodeTraceEntry {
  nodeId: string;
  nodeType?: string;
  nodeName?: string;
  status: Exclude<FlowNodeTraceStatus, "idle">;
  startedAt?: string;
  completedAt?: string;
  durationMs?: number;
  branchTaken?: string;
  inputPreview?: unknown;
  outputPreview?: unknown;
  error?: string;
}

export interface FlowParamField {
  key: string;
  label: string;
  type: "string" | "textarea" | "number" | "boolean" | "select";
  defaultValue?: unknown;
  options?: Array<{ label: string; value: string }>;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
}

export interface NodeTestResult {
  id: string;
  timestamp: string;
  params: Record<string, unknown>;
  input?: unknown;
  output?: unknown;
  error?: string;
  durationMs?: number;
  status: "completed" | "failed";
}

export interface FlowNodeRenderContext {
  node: FlowNodeDSL;
  trace?: FlowNodeTraceEntry;
  isEntry: boolean;
  selected: boolean;
}

export interface BackantFlowViewerProps {
  /** Flow definition JSON from Backant API */
  flow: FlowDefinition;
  /** Optional live or historical node execution traces keyed by nodeId */
  traces?: Record<string, FlowNodeTraceEntry>;
  /** Optional custom node card renderer */
  renderNode?: (ctx: FlowNodeRenderContext) => ReactNode;
  /** Optional per-node editable parameter schema provided by the client */
  nodeParamSchemas?: Record<string, FlowParamField[]>;
  /** Optional callback to test a single isolated node with edited parameters and mock input */
  onRunNode?: (
    nodeId: string,
    params: Record<string, unknown>,
    testInput: unknown,
  ) => Promise<NodeTestResult | unknown>;
  /** Optional active breakpoints keyed by nodeId */
  breakpoints?: string[];
  /** Called when a node breakpoint checkbox is toggled */
  onToggleBreakpoint?: (nodeId: string, enabled: boolean) => void;
  /** Color theme for the canvas and inspector */
  theme?: "light" | "dark";
  /** Layout direction */
  direction?: "TB" | "LR";
  /** Render fullscreen overlay by default (default: true) */
  fullscreen?: boolean;
  /** Optional container className */
  className?: string;
}
