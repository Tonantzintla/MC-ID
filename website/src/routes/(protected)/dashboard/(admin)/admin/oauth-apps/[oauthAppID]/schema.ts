import { z } from "zod";
import { REPORT_STATUSES } from "#lib/constants/report-status";

export const updateOauthAppSchema = z.object({
  disabled: z.boolean(),
  skipConsent: z.boolean(),
  enableEndSession: z.boolean(),
  verified: z.boolean()
});

export const handleReportSchema = z.object({
  reportID: z.string().min(1, "Report ID is required"),
  status: z.enum(REPORT_STATUSES),
  resolutionNote: z.string().max(1000).default("")
});
