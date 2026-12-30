import type { ZxcvbnFactory } from "@zxcvbn-ts/core";

let zxcvbn: Promise<ZxcvbnFactory> | null = null;

/** Imported on first use, because the dictionaries weigh about 800 KB gzipped. */
export function loadZxcvbn(): Promise<ZxcvbnFactory> {
  zxcvbn ??= Promise.all([
    import("@zxcvbn-ts/core"),
    import("@zxcvbn-ts/language-common"),
    import("@zxcvbn-ts/language-en")
  ])
    .then(
      ([core, common, en]) =>
        new core.ZxcvbnFactory({
          translations: en.translations,
          graphs: common.adjacencyGraphs,
          dictionary: { ...common.dictionary, ...en.dictionary }
        })
    )
    .catch((error: unknown) => {
      zxcvbn = null;
      throw error;
    });
  return zxcvbn;
}
