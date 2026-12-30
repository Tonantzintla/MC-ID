import oxfmt from "@jsrepo/transform-oxfmt";
import { defineConfig } from "jsrepo";

export default defineConfig({
  registries: ["@ieedan/shadcn-svelte-extras"],
  paths: {
    ui: "$ui/extras",
    component: "$components",
    hook: "$hooks/extras",
    lib: "#lib"
  },
  transforms: [oxfmt()]
});
