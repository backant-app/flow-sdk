import React, { useState } from "react";
import type {
  FlowDefinition,
  FlowNodeTraceEntry,
  NodeTestResult,
} from "../types.js";

interface ExecutionPanelProps {
  flow: FlowDefinition;
  traces?: Record<string, FlowNodeTraceEntry>;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
  history: NodeTestResult[];
  isOpen: boolean;
  onToggleOpen: () => void;
}

export function ExecutionPanel({
  flow,
  traces,
  selectedNodeId,
  onSelectNode,
  history,
  isOpen,
  onToggleOpen,
}: ExecutionPanelProps) {
  const [activeTab, setActiveTab] = useState<"execution" | "history">("execution");
  const [compareIds, setCompareIds] = useState<[string | null, string | null]>([null, null]);

  const nodeIds = Object.keys(flow.nodes ?? {});
  const activeNodeId = selectedNodeId ?? nodeIds[0] ?? null;
  const activeNode = activeNodeId ? flow.nodes[activeNodeId] : null;
  const activeTrace = activeNodeId ? traces?.[activeNodeId] : undefined;

  const toggleCompare = (id: string) => {
    setCompareIds(([a, b]) => {
      if (a === id) return [b, null];
      if (b === id) return [a, null];
      if (!a) return [id, b];
      return [a, id];
    });
  };

  const compareA = compareIds[0] ? history.find((h) => h.id === compareIds[0]) : null;
  const compareB = compareIds[1] ? history.find((h) => h.id === compareIds[1]) : null;

  return (
    <div className={`bfu-bottom-panel ${isOpen ? "bfu-bottom-panel--open" : "bfu-bottom-panel--closed"}`}>
      <div className="bfu-bottom-header">
        <div className="bfu-tabs">
          <button
            type="button"
            className={`bfu-tab ${activeTab === "execution" ? "bfu-tab--active" : ""}`}
            onClick={() => {
              setActiveTab("execution");
              if (!isOpen) onToggleOpen();
            }}
          >
            Execution
          </button>
          <button
            type="button"
            className={`bfu-tab ${activeTab === "history" ? "bfu-tab--active" : ""}`}
            onClick={() => {
              setActiveTab("history");
              if (!isOpen) onToggleOpen();
            }}
          >
            History ({history.length})
          </button>
        </div>

        <button type="button" className="bfu-close-btn" onClick={onToggleOpen}>
          {isOpen ? "▾" : "▴"}
        </button>
      </div>

      {isOpen && (
        <div className="bfu-bottom-body">
          {activeTab === "execution" ? (
            <div className="bfu-exec-grid">
              <div className="bfu-timeline">
                <div className="bfu-section-title">Timeline</div>
                {nodeIds.map((id, idx) => {
                  const n = flow.nodes[id];
                  const t = traces?.[id];
                  const status = t?.status ?? "idle";
                  return (
                    <button
                      key={id}
                      type="button"
                      className={`bfu-timeline-item ${activeNodeId === id ? "bfu-timeline-item--active" : ""}`}
                      onClick={() => onSelectNode(id)}
                    >
                      <span className="bfu-timeline-idx">{idx + 1}</span>
                      <span className="bfu-timeline-name">
                        {n.label || n.name || n.nodeName || id}
                      </span>
                      <span className={`bfu-badge bfu-badge--${status}`}>{status}</span>
                      {typeof t?.durationMs === "number" && (
                        <span className="bfu-timeline-dur">{t.durationMs}ms</span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="bfu-exec-detail">
                {activeNode ? (
                  <>
                    <div className="bfu-exec-detail-head">
                      <strong>{activeNode.label || activeNode.name || activeNode.id}</strong>
                      {activeTrace && (
                        <span className={`bfu-badge bfu-badge--${activeTrace.status}`}>
                          {activeTrace.status}
                        </span>
                      )}
                    </div>

                    {activeTrace?.error && (
                      <div className="bfu-error-box">
                        <div className="bfu-sub-label">Error</div>
                        <pre className="bfu-pre">{activeTrace.error}</pre>
                      </div>
                    )}

                    <div className="bfu-io-grid">
                      <div>
                        <div className="bfu-sub-label">Input</div>
                        <pre className="bfu-pre">
                          {activeTrace?.inputPreview !== undefined
                            ? JSON.stringify(activeTrace.inputPreview, null, 2)
                            : "—"}
                        </pre>
                      </div>
                      <div>
                        <div className="bfu-sub-label">Output</div>
                        <pre className="bfu-pre">
                          {activeTrace?.outputPreview !== undefined
                            ? JSON.stringify(activeTrace.outputPreview, null, 2)
                            : "—"}
                        </pre>
                      </div>
                    </div>

                    <details className="bfu-details">
                      <summary className="bfu-details-summary">Raw JSON (Node Config)</summary>
                      <pre className="bfu-pre">{JSON.stringify(activeNode, null, 2)}</pre>
                    </details>
                  </>
                ) : (
                  <div className="bfu-muted-note">Select a node to inspect execution details.</div>
                )}
              </div>
            </div>
          ) : (
            <div className="bfu-history-view">
              {history.length === 0 ? (
                <div className="bfu-muted-note">No test runs yet.</div>
              ) : (
                <>
                  <div className="bfu-history-list">
                    {history.map((item) => {
                      const isCompared = compareIds.includes(item.id);
                      return (
                        <div key={item.id} className="bfu-history-item">
                          <div className="bfu-history-meta">
                            <span className={`bfu-badge bfu-badge--${item.status}`}>{item.status}</span>
                            <span>{item.timestamp}</span>
                            {typeof item.durationMs === "number" && <span>{item.durationMs}ms</span>}
                            <button
                              type="button"
                              className={`bfu-compare-btn ${isCompared ? "bfu-compare-btn--active" : ""}`}
                              onClick={() => toggleCompare(item.id)}
                            >
                              {isCompared ? "Selected" : "Compare"}
                            </button>
                          </div>
                          {Object.keys(item.params).length > 0 && (
                            <div className="bfu-history-params">
                              Params: {JSON.stringify(item.params)}
                            </div>
                          )}
                          {item.error && <div className="bfu-error">{item.error}</div>}
                          {item.output !== undefined && (
                            <pre className="bfu-pre">{JSON.stringify(item.output, null, 2)}</pre>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {compareA && compareB && (
                    <div className="bfu-compare-grid">
                      <div>
                        <div className="bfu-sub-label">Run A ({compareA.timestamp})</div>
                        <pre className="bfu-pre">{JSON.stringify({ params: compareA.params, output: compareA.output }, null, 2)}</pre>
                      </div>
                      <div>
                        <div className="bfu-sub-label">Run B ({compareB.timestamp})</div>
                        <pre className="bfu-pre">{JSON.stringify({ params: compareB.params, output: compareB.output }, null, 2)}</pre>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
