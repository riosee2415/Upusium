// honeypot 필드(website)가 채워져 있으면 봇으로 간주.
export function isBot(honeypot: string | undefined): boolean {
  return !!honeypot && honeypot.trim().length > 0
}
