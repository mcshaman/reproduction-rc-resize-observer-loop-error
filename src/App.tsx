import React, { useRef, useEffect, useState } from "react";
import RcResizeObserver from "rc-resize-observer";
import ErrorMessage from "./ErrorMessage";
import NoErrorMessage from "./NoErrorMessage";

// rc-resize-observer defers its onResize callback via a microtask:
//
//   Promise.resolve().then(() => onResize(sizeInfo, target))
//
// This keeps the resize → callback → layout-change → resize loop
// within the same animation frame, exceeding the browser's depth
// limit and throwing:
//
//   "ResizeObserver loop completed with undelivered notifications"
//
// In Chrome 132+, ErrorEvent.error is populated for this error,
// causing error trackers (BugSnag, Sentry) to capture it.

const LoopTrigger = ({ index }) => {
  const ref = useRef(null);

  return (
    <RcResizeObserver
      onResize={() => {
        // Mutate the element's height inside the resize callback.
        // rc-resize-observer delivers this via Promise.resolve().then(),
        // which still runs in the same frame — creating the loop.
        if (ref.current) {
          const current = ref.current.offsetHeight;
          ref.current.style.height = (current <= 20 ? 21 : 20) + "px";
        }
      }}
    >
      <div ref={ref}>Element {index}</div>
    </RcResizeObserver>
  );
};

export default function App() {
  const [result, setResult] = useState<EventInfo | null>(null);

  useEffect(() => {
    const handler = (event) => {
      if (event.message?.includes("ResizeObserver")) {
        setResult({
          caught: true,
          errorProp: event.error,
          errorType: typeof event.error,
        });
      }
    };
    window.addEventListener("error", handler);

    // If no error after 2s, report not confirmed
    const timeout = setTimeout(() => {
      setResult((prev) =>
        prev ? prev : { caught: false, errorProp: null, errorType: "n/a" }
      );
    }, 2000);

    return () => {
      window.removeEventListener("error", handler);
      clearTimeout(timeout);
    };
  }, []);

  return (
    <div style={{ maxWidth: 600, margin: "40px auto", padding: "0 16px" }}>
      <h2>rc-resize-observer loop reproduction</h2>
      {!result && <p>Waiting for result...</p>}
      {result?.caught && <ErrorMessage result={result} />}
      {result && !result.caught && <NoErrorMessage />}
      {Array.from({ length: 10 }, (_, i) => (
        <LoopTrigger key={i} index={i} />
      ))}
    </div>
  );
}
