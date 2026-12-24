// Lets a test load source files that import each other without ".ts" (as the site's bundler does).
// Use: import "./ts.ts"; const { thing } = await import("../src/…/file.ts");
import { registerHooks } from "node:module";

registerHooks({
  resolve(id, context, next) {
    try {
      return next(id, context);
    } catch (e) {
      if (/^\.\.?\//.test(id) && !/\.\w+$/.test(id)) return next(`${id}.ts`, context);
      throw e;
    }
  },
});
