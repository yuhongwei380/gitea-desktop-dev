/** Keep diagnostics local; this unofficial client has no reporting service. */
export async function reportError(
  error: Error,
  _extra?: { [key: string]: string },
  nonFatal?: boolean
) {
  log.error(
    nonFatal ? 'Non-fatal application error' : 'Application error',
    error
  )
}
