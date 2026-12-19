import { defineParams } from "@sveltejs/kit/params";

const matchWellKnown = (param: string) => {
  const isWellKnownPath = /^\.well-known(?:\/.*)?$/i.test(param);

  return isWellKnownPath;
};

export const params = defineParams({
  wellKnown: (param) => (matchWellKnown(param) ? param : undefined)
});
