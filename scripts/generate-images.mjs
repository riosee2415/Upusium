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

// 무드: 광학 / 빛 한 줄기 — 순수한 블랙 보이드, 빛만이 유일한 포인트.
// 시네마틱·럭셔리·신비로움. AI/AX = "어둠을 가르는 한 줄기 지성의 빛"의 메타포.
const jobs = [
  {
    file: 'public/images/hero.png',
    size: '1536x1024',
    prompt:
      'Cinematic abstract fine-art photograph on a pure black void background. A single thin shaft of cold blue-white light cuts diagonally through total darkness and passes through a precisely faceted glass prism, refracting into a few clean parallel rays. Volumetric light, fine suspended dust particles glinting in the beam, deep absolute blacks dominating roughly 90 percent of the frame, with only one ribbon of luminous blue-white light. Minimal, luxurious, mysterious, high-end editorial, ultra sharp, shallow depth of field. No people, no faces, no text, no logos, no watermark. Photorealistic, high resolution.',
  },
  {
    file: 'public/images/aperture.png',
    size: '1024x1024',
    prompt:
      'Cinematic abstract macro photograph on a pure black background. A single circular optical lens element catches one concentrated beam of cold blue-white light, producing concentric refraction rings and a faint lens flare against absolute darkness. Predominantly black (about 90 percent), one point of luminous light, volumetric haze, precision-engineered glass, mysterious and luxurious, high-end editorial. No people, no text, no logos, no watermark. Photorealistic, ultra sharp.',
  },
  {
    file: 'public/images/host.png',
    size: '1024x1024',
    prompt:
      'Cinematic abstract photograph on a pure black void. One faint shaft of pale blue-white light descends through deep darkness and soft drifting fog, catching a few suspended particles, fading into absolute black at the edges. Extremely minimal, contemplative, mysterious, luxurious, cinematic. Roughly 92 percent black with a single quiet ribbon of light. No people, no faces, no text, no logos, no watermark. Photorealistic, high resolution.',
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
