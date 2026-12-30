import type { PrimaryMcAccount, Session, User } from "#lib/server/auth";

declare global {
  namespace App {
    interface Locals {
      session?: Session;
      user?: User;
      primaryMcAccount?: PrimaryMcAccount;
    }
    interface PageData {
      user?: User;
      primaryMcAccount?: PrimaryMcAccount;
    }
  }
}
