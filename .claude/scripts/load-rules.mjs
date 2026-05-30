// SessionStart hook: inject rules.md into the session context.
// No external deps (jq is not available on this machine).
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = process.env.CLAUDE_PROJECT_DIR || process.cwd()
try {
  const content = readFileSync(join(dir, 'rules.md'), 'utf8')
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'SessionStart',
        additionalContext: content,
      },
    })
  )
} catch {
  // rules.md absent → emit nothing, do not block the session.
}
