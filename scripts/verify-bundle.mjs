/**
 * Guards the one mistake that silently disables the whole client half: the
 * module loader looks the factory up by package name, so a bundle id that is
 * not the package name never matches and `apply()` never runs.
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..')
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const client = readFileSync(join(root, 'client.js'), 'utf8')

const match = client.match(/__ModuleLoader__\.load\(\{\s*id:\s*'([^']+)'/)
if (match === null) {
  console.error('verify-bundle: client.js has no __ModuleLoader__.load({ id: ... })')
  process.exit(1)
}
if (match[1] !== pkg.name) {
  console.error(`verify-bundle: bundle id "${match[1]}" !== package name "${pkg.name}"`)
  process.exit(1)
}

const patch = readFileSync(join(root, 'cordis.patch.yml'), 'utf8')
if (!patch.includes(pkg.name)) {
  console.error(`verify-bundle: cordis.patch.yml does not reference ${pkg.name}`)
  process.exit(1)
}

console.log(`verify-bundle ok: ${pkg.name}@${pkg.version}`)
