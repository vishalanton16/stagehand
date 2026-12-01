import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "@browserbasehq/stagehand") {
      throw new Error("Listing facade tools should not load the browser SDK");
    }
    return nextResolve(specifier, context);
  },
});
