// 빌드 타임 1회성 도구 — 앱 런타임 아님.
// gpt-image-2로 컨셉 이미지를 생성해 public/images/ 에 저장한다.
// 실행: node scripts/generate-images.mjs   (.env 의 OPENAI_API_KEY 사용)
import { writeFileSync, readFileSync, existsSync } from 'node:fs'

function loadKey() {
  if (process.env.OPENAI_API_KEY) return process.env.OPENAI_API_KEY
  if (existsSync('.env')) {
    const line = readFileSync('.env', 'utf8')
      .split(/\r?\n/)
      .find((l) => l.startsWith('OPENAI_API_KEY='))
    if (line) return line.slice('OPENAI_API_KEY='.length).trim()
  }
  throw new Error('OPENAI_API_KEY not found (env or .env)')
}

const KEY = loadKey()
const MODEL = 'gpt-image-2'

const jobs = [
  {
    file: 'public/images/hero.png',
    size: '1536x1024',
    prompt:
      'Editorial magazine photograph of an intimate evening dinner table set for a small private gathering. A linen-clothed wooden table with a few lit candles, simple elegant ceramic plates, glasses of red wine, fresh bread and seasonal dishes, soft warm evening light from a nearby window, two or three empty chairs suggesting guests about to arrive. Bright, clean, modern editorial aesthetic, airy warm tones, shallow depth of field. No people, no faces, no text, no logos, no watermark. Photorealistic, high resolution.',
  },
  {
    file: 'public/images/detail.png',
    size: '1024x1024',
    prompt:
      'Close-up editorial detail photograph of a shared dinner: a ceramic bowl of food being passed across a candlelit table, a linen napkin, a glass of wine, warm soft evening light, simple modern table setting. Bright clean editorial magazine aesthetic, warm airy tones, shallow depth of field. No faces, no text, no logos, no watermark. Photorealistic.',
  },
]

async function gen({ file, size, prompt }) {
  const res = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ model: MODEL, prompt, size, n: 1 }),
  })
  const json = await res.json()
  if (!res.ok) {
    throw new Error(`${file}: HTTP ${res.status} — ${JSON.stringify(json.error ?? json).slice(0, 300)}`)
  }
  const b64 = json.data?.[0]?.b64_json
  if (!b64) throw new Error(`${file}: no b64_json in response`)
  writeFileSync(file, Buffer.from(b64, 'base64'))
  console.log(`saved ${file} (${size})`)
}

for (const job of jobs) {
  await gen(job)
}
console.log('done')
