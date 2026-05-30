// pool에서 capacity개를 균등 무작위로 중복 없이 선택한다.
// randomFn은 [0,1) 난수 (테스트 주입 가능). 기본값은 Math.random.
export function drawWinners(
  pool: string[],
  capacity: number,
  randomFn: () => number = Math.random
): string[] {
  const arr = [...pool]
  const n = Math.min(capacity, arr.length)
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(randomFn() * (arr.length - i))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr.slice(0, n)
}
