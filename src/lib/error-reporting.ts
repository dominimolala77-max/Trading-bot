type ReportedErrorOptions = {
  mechanism?: "manual" | "onerror" | "unhandledrejection" | "react_error_boundary";
  handled?: boolean;
  severity?: "error" | "warning" | "info";
};

/**
 * Central place to report client-side errors. Currently logs to the
 * console; swap in your own error-monitoring service (e.g. Sentry) here
 * if/when you add one.
 */
export function reportError(
  error: unknown,
  context: Record<string, unknown> = {},
  options: ReportedErrorOptions = {},
) {
  if (typeof window === "undefined") return;
  console.error("[error-reporting]", error, {
    route: window.location.pathname,
    mechanism: "react_error_boundary",
    handled: false,
    severity: "error",
    ...options,
    ...context,
  });
}
