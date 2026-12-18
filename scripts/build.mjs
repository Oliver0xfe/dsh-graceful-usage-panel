import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { stripTypeScriptTypes } from 'node:module'

const rootDir = dirname(dirname(fileURLToPath(import.meta.url)))
const clientDir = join(rootDir, 'src', 'client')
const pkg = JSON.parse(readFileSync(join(rootDir, 'package.json'), 'utf8'))
const packageName = pkg.name

const EXTERNALS = new Set([
  'react',
  'react/jsx-runtime',
  'react-dom',
  '@deepseek-ai/cordis',
  '@deepseek-ai/dsh-client-store',
  '@deepseek-ai/dsh-client-ui-primitives/client',
  '@deepseek-ai/dsh-token-meter/client',
])

const LOCAL_MODULES = [
  { id: 1, file: 'format.ts' },
  { id: 2, file: 'stats.ts' },
  { id: 3, file: 'components.ts' },
  { id: 4, file: 'index.ts' },
]

function stripAndTransform(source, fileLabel) {
  let js = stripTypeScriptTypes(source, { mode: 'transform', sourceUrl: fileLabel })
  const exportedNames = []

  js = js.replace(
    /^import\s+\{([\s\S]*?)\}\s+from\s+['"]([^'"]+)['"]\s*;?/gm,
    (_, specs, from) => {
      const bindings = specs
        .split(',')
        .map(s => s.trim())
        .filter(s => s.length > 0 && !/^type\s+/.test(s))
        .map(s => s.replace(/\s+as\s+/, ': '))
        .join(', ')
      if (bindings.length === 0) return ''
      if (from === 'react/jsx-runtime') {
        return `const {${bindings}} = __jsx_runtime__;`
      }
      if (EXTERNALS.has(from)) {
        return `const {${bindings}} = require(${JSON.stringify(from)});`
      }
      const target = LOCAL_MODULES.find(m => m.file === from.replace(/^\.\//, ''))
      if (!target) {
        throw new Error(`[build] Unresolved external import "${from}" in ${fileLabel}`)
      }
      return `const {${bindings}} = __mod(${target.id});`
    },
  )

  js = js.replace(/^export\s+const\s+([A-Za-z0-9_$]+)\s*=/gm, (_, name) => {
    exportedNames.push(name)
    return `const ${name} =`
  })
  js = js.replace(/^export\s+function\s+([A-Za-z0-9_$]+)\s*\(/gm, (_, name) => {
    exportedNames.push(name)
    return `function ${name}(`
  })
  js = js.replace(/^export\s+class\s+([A-Za-z0-9_$]+)/gm, (_, name) => {
    exportedNames.push(name)
    return `class ${name}`
  })
  js = js.replace(/^export\s+(?:interface|type)\s+[\s\S]*?(?=\n(?:export|const|function|class|\/\*\*|$))/gm, '')

  const exportLines = exportedNames.map(n => `exports.${n} = ${n};`).join('\n')
  return `${js}\n${exportLines}\n`
}

const cssText = readFileSync(join(clientDir, 'styles.css'), 'utf8')
const compiledModules = LOCAL_MODULES.map(({ id, file }) => {
  const raw = readFileSync(join(clientDir, file), 'utf8')
  const body = stripAndTransform(raw, file)
  return `${id}: function(require, exports, __jsx_runtime__, __mod) {\n${body}\n}`
})

const clientBundle = `// Built by scripts/build.mjs for DeepSeek Harness client-modules
window.__ModuleLoader__.load({
  id: ${JSON.stringify(packageName)},
  factory: (require) => {
    const __jsx_runtime__ = require("react/jsx-runtime");
    const __cache = {};
    const __defs = {
      ${compiledModules.join(',\n      ')}
    };
    function __mod(id) {
      if (__cache[id]) return __cache[id].exports;
      const m = { exports: {} };
      __cache[id] = m;
      __defs[id](require, m.exports, __jsx_runtime__, __mod);
      return m.exports;
    }
    const __entry = __mod(4);
    return {
      inject: __entry.inject,
      apply: __entry.apply,
    };
  },
  meta: () => ({
    stylesheets: {
      "src/client/styles.css": {
        text: () => ${JSON.stringify(cssText)}
      }
    }
  })
});
`

writeFileSync(join(rootDir, 'lib', 'client.js'), clientBundle, 'utf8')

const hostBundle = `// Built by scripts/build.mjs
export const name = ${JSON.stringify(packageName)};
export function apply() {}
`
writeFileSync(join(rootDir, 'lib', 'index.js'), hostBundle, 'utf8')

console.log(`[build] Generated lib/client.js (${clientBundle.length} bytes) & lib/index.js for ${packageName}`)
