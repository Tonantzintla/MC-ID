export * from "./auth-schema";
export * from "./codes";
export * from "./minecraft-account";
export * from "./relations";
export * from "./reports";

// Named exports win over `export *`, so these replace the generated relations from auth-schema.ts.
export { oauthClientRelations, userRelations } from "./relations";
