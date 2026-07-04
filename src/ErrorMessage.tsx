export interface EventInfo {
  caught: boolean;
  errorProp: any;
  errorType: string;
}

export default function ({ result }) {
  <div
    style={{
      padding: 16,
      borderRadius: 6,
      background: result.errorProp != null ? "#fff1f0" : "#fffbe6",
      border: `1px solid ${result.errorProp != null ? "#ffa39e" : "#ffe58f"}`,
      marginBottom: 16,
    }}
  >
    <p style={{ color: "#cf1322", fontWeight: "bold", margin: 0 }}>
      CONFIRMED — ResizeObserver loop error was thrown.
    </p>
    <pre style={{ margin: "12px 0 0", fontSize: 13 }}>
      {`ErrorEvent.error: ${JSON.stringify(result.errorProp)} (${
        result.errorType
      })\n\n`}
      {result.errorProp != null
        ? "ERROR TRACKERS AFFECTED: event.error is populated (non-null).\nBugSnag/Sentry WILL capture this as an unhandled error.\nThis is the Chrome 132+ behaviour change."
        : "Error trackers NOT affected: event.error is null.\nBugSnag/Sentry will silently discard this.\nThis is the pre-Chrome-132 behaviour."}
    </pre>
  </div>;
}
