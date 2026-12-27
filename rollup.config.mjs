import typescript from '@rollup/plugin-typescript';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';

export default {
  input: 'src/dynamic-entity-card.ts',
  output: [
    { file: 'dist/dynamic-entity-card.js', format: 'iife', sourcemap: true, name: 'DynamicEntityCard' },
    { file: 'dist/ha-person-card.js', format: 'iife', sourcemap: true, name: 'DynamicEntityCardLegacy' }
  ],
  plugins: [
    nodeResolve(),
    commonjs(),
    typescript({
      tsconfig: './tsconfig.json'
    })
  ].filter(Boolean)
};
