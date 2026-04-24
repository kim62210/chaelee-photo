import { type Metric, onCLS, onINP, onLCP } from 'web-vitals';

export type WebVitalReporter = (metric: Metric) => void;

export function reportWebVitals(reporter: WebVitalReporter) {
  onCLS(reporter);
  onINP(reporter);
  onLCP(reporter);
}
