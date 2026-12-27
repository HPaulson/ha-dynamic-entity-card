import { readFileSync } from 'node:fs';
import typescript from '@rollup/plugin-typescript';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';

const notices = ['LICENSE', 'LICENSES/ISC.txt', 'THIRD_PARTY_NOTICES.txt']
  .map((file) => readFileSync(new URL(file, import.meta.url), 'utf8'))
  .join('\n\n');
const banner = `/*!\n${notices}\n*/`;

export default {
  input: 'src/dynamic-entity-card.ts',
  output: [
    { file: 'dist/dynamic-entity-card.js', format: 'iife', banner, sourcemap: true, name: 'DynamicEntityCard' },
    { file: 'dist/ha-person-card.js', format: 'iife', banner, sourcemap: true, name: 'DynamicEntityCardLegacy' }
  ],
  plugins: [
    nodeResolve(),
    commonjs(),
    typescript({
      tsconfig: './tsconfig.json'
    })
  ].filter(Boolean)
};
