import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
execFileSync('python3', [path.join(root, 'scripts/articles/build.py')], { cwd: root, stdio: 'inherit' })
