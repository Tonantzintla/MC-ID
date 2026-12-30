import { relations } from "drizzle-orm";
import {
  apikey,
  oauthClient,
  oauthClientRelations as generatedOAuthClientRelations,
  user,
  userRelations as generatedUserRelations
} from "./auth-schema";
import { verificationCodes } from "./codes";
import { minecraftAccount } from "./minecraft-account";
import { oauthClientReport } from "./reports";

// `pnpm auth:generate` overwrites auth-schema.ts, and Drizzle's types see only one relations() per table. So these two
// extend the generated ones, and index.ts exports them in their place.
export const userRelations = relations(user, (helpers) => ({
  ...generatedUserRelations.config(helpers),
  minecraftAccounts: helpers.many(minecraftAccount)
}));

export const oauthClientRelations = relations(oauthClient, (helpers) => ({
  ...generatedOAuthClientRelations.config(helpers),
  oauthClientReports: helpers.many(oauthClientReport)
}));

export const minecraftAccountRelations = relations(minecraftAccount, ({ one }) => ({
  user: one(user, {
    fields: [minecraftAccount.userId],
    references: [user.id]
  })
}));

export const appsRelations = relations(apikey, ({ one }) => ({
  user: one(user, {
    fields: [apikey.referenceId],
    references: [user.id]
  })
}));

export const codeRelations = relations(verificationCodes, ({ one }) => ({
  apiKey: one(apikey, {
    fields: [verificationCodes.appApiKeyId],
    references: [apikey.id]
  })
}));

export const oauthClientReportRelations = relations(oauthClientReport, ({ one }) => ({
  oauthClient: one(oauthClient, {
    fields: [oauthClientReport.clientId],
    references: [oauthClient.clientId]
  }),
  reporter: one(user, {
    fields: [oauthClientReport.reporterId],
    references: [user.id]
  }),
  resolvedBy: one(user, {
    fields: [oauthClientReport.resolvedById],
    references: [user.id]
  })
}));
