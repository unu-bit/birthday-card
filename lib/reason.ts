// Short text for the logs. Never log the whole error: Postgres puts the guest's phone number in its details.
export const reason = (error: unknown) => {
  if (!(error instanceof Error)) return 'unknown error'
  return error.message || String((error as NodeJS.ErrnoException).code ?? error.name)
}
