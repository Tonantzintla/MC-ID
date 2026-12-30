enum Scope {
  PROFILE = "profile",
  EMAIL = "email",
  CONNECTIONS = "connections",
  OPENID = "openid",
  OFFLINE_ACCESS = "offline_access"
}

const scopes = [
  {
    label: "OpenID Connect",
    value: Scope.OPENID,
    description: "Identify users with OpenID Connect ID tokens",
    consentDescription: "Identify your MC-ID account"
  },
  {
    label: "Profile",
    value: Scope.PROFILE,
    description: "Access to basic Minecraft profile information",
    consentDescription: "See your display name, picture and linked Minecraft accounts"
  },
  {
    label: "Email",
    value: Scope.EMAIL,
    description: "Access to email addresses",
    consentDescription: "Access your email address"
  },
  {
    label: "Connections",
    value: Scope.CONNECTIONS,
    description: "Access to connections; e.g. Discord",
    consentDescription: "Access your linked connections, e.g. Discord"
  },
  {
    label: "Offline access",
    value: Scope.OFFLINE_ACCESS,
    description: "Allow refresh tokens to keep access after the initial sign-in",
    consentDescription: "Keep access while you are away until you revoke it"
  }
] as const;

/** Claims an app can request by name. The provider ignores every other name. */
const supportedClaims = ["sub", "name", "email", "email_verified", "accounts", "connections"];

export { Scope, scopes, supportedClaims };
