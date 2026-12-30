/** A review goes live only with its text and the customer's permission. */
export function canPublish(type: string, body: string, data: unknown) {
  return type !== "review" || (body.trim() !== "" && (data as { permission?: boolean } | null)?.permission === true);
}
