import { rollup } from "rollup";
import config from "../rollup.config.mjs";

const { output, ...input } = config;
try {
  const bundle = await rollup(input);
  try {
    for (const destination of output) await bundle.write(destination);
  } finally {
    await bundle.close();
  }
  console.log("Built Dynamic Entity Card and legacy resource.");
  // The TypeScript plugin can retain a handle after the bundle is closed.
  process.exit(0);
} catch (error) {
  console.error(error);
  process.exit(1);
}
