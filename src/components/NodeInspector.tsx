import React, { useState, useEffect } from "react";
import type {
  FlowNodeDSL,
  FlowNodeTraceEntry,
  FlowParamField,
  NodeTestResult,
} from "../types.js";

interface InspectorOverlayProps {
  node: FlowNodeDSL | null;
  trace?: FlowNodeTraceEntry;
  paramSchema?: FlowParamField[];
  hasBreakpoint?: boolean;
  onToggleBreakpoint?: (nodeId: string, enabled: boolean) => void;
  onClose: () => void;
  onRunNode?: (
    nodeId: string,
    params: Record<string, unknown>,
    testInput: unknown,
  ) => Promise<NodeTestResult | unknown>;
  onTestResult?: (nodeId: string, result: NodeTestResult) => void;
}

export function InspectorOverlay({
  node,
  trace,
  paramSchema,
  hasBreakpoint = false,
  onToggleBreakpoint,
  onClose,
  onRunNode,
  onTestResult,
}: InspectorOverlayProps) {
  const [params, setParams] = useState<Record<string, unknown>>({});
  const [testInputRaw, setTestInputRaw] = useState("{}");
  const [inputError, setInputError] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!node) return;
    const defaults: Record<string, unknown> = {};
    if (paramSchema) {
      for (const field of paramSchema) {
        defaults[field.key] = field.defaultValue ?? (field.type === "boolean" ? false : "");
      }
    }
    setParams(defaults);
    setTestInputRaw(
      trace?.inputPreview !== undefined ? JSON.stringify(trace.inputPreview, null, 2) : "{}",
    );
    setInputError(null);
  }, [node?.id]);

  if (!node) return null;

  const handleParamChange = (key: string, value: unknown) => {
    setParams((prev) => ({ ...prev, [key]: value }));
  };

  const handleRunNodeTest = async () => {
    if (!onRunNode) return;
    let parsedInput: unknown = {};
    try {
      parsedInput = testInputRaw.trim() ? JSON.parse(testInputRaw) : {};
      setInputError(null);
    } catch (err) {
      setInputError(err instanceof Error ? err.message : "Invalid JSON");
      return;
    }

    setIsRunning(true);
    const started = Date.now();
    try {
      const res = await onRunNode(node.id, params, parsedInput);
      const durationMs = Date.now() - started;
      const entry: NodeTestResult =
        res && typeof res === "object" && "status" in res
          ? (res as NodeTestResult)
          : {
              id: `${Date.now()}`,
              timestamp: new Date().toLocaleTimeString(),
              params: { ...params },
              input: parsedInput,
              output: res,
              durationMs,
              status: "completed",
            };
      onTestResult?.(node.id, entry);
    } catch (err) {
      const entry: NodeTestResult = {
        id: `${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        params: { ...params },
        input: parsedInput,
        error: err instanceof Error ? err.message : String(err),
        durationMs: Date.now() - started,
        status: "failed",
      };
      onTestResult?.(node.id, entry);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="bfu-overlay" onClick={(e) => e.stopPropagation()}>
      <div className="bfu-inspector-header">
        <div>
          <span className="bfu-node-type">{node.type}</span>
          <h3 className="bfu-inspector-title">
            {node.label || node.name || node.nodeName || node.id}
          </h3>
          {node.description && (
            <p className="bfu-inspector-desc">{node.description}</p>
          )}
        </div>
        <div className="bfu-inspector-actions">
          {onToggleBreakpoint && (
            <button
              type="button"
              onClick={() => onToggleBreakpoint(node.id, !hasBreakpoint)}
              className={`bfu-bp-btn ${hasBreakpoint ? "bfu-bp-btn--active" : ""}`}
              title="Pause execution before this node"
            >
              <span className="bfu-bp-dot" />
              Breakpoint
            </button>
          )}
          <button type="button" onClick={onClose} className="bfu-close-btn" aria-label="Close overlay">
            ×
          </button>
        </div>
      </div>

      <div className="bfu-inspector-body">
        {paramSchema && paramSchema.length > 0 ? (
          <section className="bfu-section">
            <div className="bfu-section-title">Parameters</div>
            <div className="bfu-form">
              {paramSchema.map((field) => (
                <label key={field.key} className="bfu-field">
                  <span className="bfu-field-label">{field.label}</span>
                  {field.type === "select" ? (
                    <select
                      className="bfu-input"
                      value={String(params[field.key] ?? "")}
                      onChange={(e) => handleParamChange(field.key, e.target.value)}
                    >
                      {(field.options ?? []).map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  ) : field.type === "textarea" ? (
                    <textarea
                      className="bfu-textarea"
                      rows={4}
                      value={String(params[field.key] ?? "")}
                      placeholder={field.placeholder}
                      onChange={(e) => handleParamChange(field.key, e.target.value)}
                    />
                  ) : field.type === "number" ? (
                    <input
                      type="number"
                      className="bfu-input"
                      value={params[field.key] === "" ? "" : Number(params[field.key] ?? 0)}
                      min={field.min}
                      max={field.max}
                      step={field.step ?? "any"}
                      onChange={(e) =>
                        handleParamChange(
                          field.key,
                          e.target.value === "" ? "" : Number(e.target.value),
                        )
                      }
                    />
                  ) : field.type === "boolean" ? (
                    <input
                      type="checkbox"
                      checked={Boolean(params[field.key])}
                      onChange={(e) => handleParamChange(field.key, e.target.checked)}
                    />
                  ) : (
                    <input
                      type="text"
                      className="bfu-input"
                      value={String(params[field.key] ?? "")}
                      placeholder={field.placeholder}
                      onChange={(e) => handleParamChange(field.key, e.target.value)}
                    />
                  )}
                </label>
              ))}
            </div>
          </section>
        ) : (
          <div className="bfu-muted-note">No editable parameters defined for this node.</div>
        )}

        {onRunNode && (
          <section className="bfu-section">
            <details className="bfu-details">
              <summary className="bfu-details-summary">Test Input (JSON)</summary>
              <textarea
                className="bfu-textarea"
                value={testInputRaw}
                onChange={(e) => setTestInputRaw(e.target.value)}
                rows={3}
                spellCheck={false}
              />
            </details>
            {inputError && <div className="bfu-error">{inputError}</div>}
            <button
              type="button"
              onClick={handleRunNodeTest}
              disabled={isRunning}
              className="bfu-run-btn"
            >
              {isRunning ? "Running Node..." : "Run Node"}
            </button>
          </section>
        )}
      </div>
    </div>
  );
}
