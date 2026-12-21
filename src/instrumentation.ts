/**
 * Next.js instrumentation hook — Node.js runtime only.
 * Dynamically imports tracing so Edge runtime / build checks never load
 * Node-only OpenTelemetry packages.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { registerTracing } = await import('./lib/tracing')
    registerTracing()
  }
}
