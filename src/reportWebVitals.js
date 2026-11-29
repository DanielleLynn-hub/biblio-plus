import { onCLS, onINP, onLCP } from 'web-vitals'

export function reportWebVitals() {
  const report = ({ name, value, rating }) => {
    console.info(`[Core Web Vitals] ${name}: ${value.toFixed(3)} (${rating})`)
  }

  onCLS(report)
  onINP(report)
  onLCP(report)
}
