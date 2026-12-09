"use client";

import { useReportWebVitals } from "next/web-vitals";

type Gtag = (command: "event", name: string, params: Record<string, unknown>) => void;

/**
 * Real-user Core Web Vitals (LCP, INP, CLS, FCP, TTFB) sent to the existing
 * GA4 property as events, so field data no longer depends on CrUX alone.
 */
export default function WebVitals() {
  useReportWebVitals((metric) => {
    const gtag = (window as unknown as { gtag?: Gtag }).gtag;
    if (typeof gtag !== "function") return;
    gtag("event", metric.name, {
      // GA4 event values must be integers; CLS is scaled to keep precision.
      value: Math.round(metric.name === "CLS" ? metric.value * 1000 : metric.value),
      metric_id: metric.id,
      metric_value: metric.value,
      metric_delta: metric.delta,
      metric_rating: metric.rating,
      navigation_type: metric.navigationType,
      page_path: window.location.pathname,
      non_interaction: true,
    });
  });
  return null;
}
