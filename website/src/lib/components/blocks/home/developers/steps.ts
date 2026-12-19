// Setup story shown in the developers section; panel i in developer-section.svelte illustrates step i.
export const steps = [
  {
    title: "Create an app",
    body: "Register your app in the developer dashboard with a name, its URL and a redirect URI. You get a client ID and secret back."
  },
  {
    title: "Add MC-ID as a provider",
    body: "MC-ID is a standard OpenID Connect provider. Use existing libraries like NextAuth, Auth.js, or Passport.js. With Better Auth it looks like this:"
  },
  {
    title: "Players sign in with Minecraft",
    body: "Your users sign in with their Minecraft account through MC-ID. Need more control? Use the REST API for custom integrations and headless flows."
  }
] as const;
