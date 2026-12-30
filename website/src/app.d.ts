import type { ForkableLogger } from "evlog";
import type { PrimaryMcAccount, Session, User } from "#lib/server/auth";

declare global {
  namespace App {
    interface Locals {
      session?: Session;
      user?: User;
      primaryMcAccount?: PrimaryMcAccount;
      log: ForkableLogger;
    }
    interface PageData {
      user?: User;
      primaryMcAccount?: PrimaryMcAccount;
    }
  }
}
