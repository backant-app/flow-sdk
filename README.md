# @backant-app/flow-ui

Read-only Flow visualization, parameter inspection, and temporary-input test runner UI utility library for Backant React applications.

## Installation

```bash
npm install @backant-app/flow-ui
```

## Usage

```tsx
import { BackantFlowViewer } from "@backant-app/flow-ui";
import "@backant-app/flow-ui/styles.css";

export function FlowDebugPanel({ flow, traces, onRun, isRunning }) {
  return (
    <div style={{ height: "640px" }}>
      <BackantFlowViewer
        flow={flow}
        traces={traces}
        onRun={onRun}
        isRunning={isRunning}
        theme="dark"
      />
    </div>
  );
}
```
