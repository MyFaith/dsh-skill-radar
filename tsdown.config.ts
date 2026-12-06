import { defineConfig } from 'tsdown'

export default defineConfig([
  {
    entry: {
      index: 'src/index.ts',
    },
    outDir: 'lib',
    format: ['esm'],
    platform: 'node',
    target: 'node22',
    sourcemap: true,
    clean: false,
    dts: false,
    outExtensions: () => ({ js: '.js' }),
    external: [
      /^@deepseek-ai\//,
      /^node:/,
    ],
  },
  {
    entry: {
      client: 'src/client/index.tsx',
    },
    outDir: 'lib',
    format: ['cjs'],
    platform: 'browser',
    target: 'es2022',
    sourcemap: true,
    clean: false,
    dts: false,
    outExtensions: () => ({ js: '.js' }),
    banner: {
      js: 'window.__ModuleLoader__.load({ id: "dsh-skill-radar", factory: (require) => {\nvar module = { exports: {} };\nvar exports = module.exports;',
    },
    footer: {
      js: 'return module.exports;\n} });',
    },
    external: [
      /^@deepseek-ai\//,
      'react',
      'react-dom',
      'react/jsx-runtime',
    ],
  },
])
