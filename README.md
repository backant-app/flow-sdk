# @backant-app/flow-sdk

Read-only Flow visualization, parameter inspection, and step-debugger SDK for Backant React applications.

## Installation

```bash
npm install @backant-app/flow-sdk
```

## Usage

```tsx
import { BackantFlowViewer } from "@backant-app/flow-sdk";
import "@backant-app/flow-sdk/styles.css";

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
