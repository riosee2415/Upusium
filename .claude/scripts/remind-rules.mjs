// Stop hook: occasionally remind to capture new lessons into rules.md.
// Fires ~1 in 4 stops to avoid noise. No external deps.
if (Math.floor(Math.random() * 4) === 0) {
  process.stdout.write(
    JSON.stringify({
      systemMessage:
        '📝 이번 작업에서 새 교훈(실패·비효율·반복 실수)이 있었다면 rules.md에 추가하세요.',
    })
  )
}
