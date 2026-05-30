// deadline(ISO, UTC 저장) 시각에 도달하거나 지나면 마감.
export function isClosed(deadlineISO: string, now: Date = new Date()): boolean {
  return now.getTime() >= new Date(deadlineISO).getTime()
}
