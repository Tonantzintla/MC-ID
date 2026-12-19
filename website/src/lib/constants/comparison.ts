// Facts checked against each service's public docs, source and live endpoints in December 2026.
// true and false render as yes/no; a string is shown as-is for answers that are neither.
export type Verdict = boolean | string;

export interface Provider {
  id: string;
  name: string;
  url?: string;
  summary: string;
  points: { text: string; source?: { label: string; href: string } }[];
}

export interface Feature {
  label: string;
  // Whether `true` is the good answer, so the UI can tell a win from a loss.
  goodWhen: boolean;
  values: Record<string, Verdict>;
}

export const providers: Provider[] = [
  {
    id: "mc-id",
    name: "MC-ID",
    url: "https://mc-id.com",
    summary:
      "Our OpenID Connect provider. Players join our Minecraft server with their normal game and type in the code it gives them.",
    points: []
  },
  {
    id: "mc-auth-com",
    name: "Mc-Auth.com",
    url: "https://mc-auth.com",
    summary:
      "Free and open source, around since 2019. Players join a server to get a code, the same idea as MC-ID, but apps talk to it over plain OAuth 2.0.",
    points: [
      {
        text: "There's no OpenID Connect discovery, no ID tokens, no refresh tokens and no PKCE. Its token responses also stray from the OAuth spec, so some OAuth libraries need workarounds.",
        source: { label: "PKCE issue", href: "https://github.com/Mc-Auth-com/Mc-Auth/issues/266" }
      },
      {
        text: 'Apart from upkeep, not much is happening. Recent commits are mostly dependency updates, and the maintainer wrote that a rewrite is planned "in the somewhat far future".',
        source: { label: "Maintainer comment", href: "https://github.com/Mc-Auth-com/Mc-Auth/issues/196" }
      },
      {
        text: "The docs are one wiki page.",
        source: { label: "Wiki", href: "https://github.com/Mc-Auth-com/Mc-Auth/wiki" }
      },
      {
        text: 'Players can\'t revoke apps, delete their account or turn on 2FA yet. Those settings pages still say "Work In Progress".'
      }
    ]
  },
  {
    id: "microsoft",
    name: "Microsoft login",
    url: "https://minecraft.wiki/w/Microsoft_authentication",
    summary:
      "Skip the middleman and use Microsoft sign-in yourself. You then trade tokens through Xbox Live and XSTS until you reach the player's Minecraft profile.",
    points: [
      {
        text: "New apps need Mojang's approval before they can call Minecraft's APIs. Until Mojang adds you to its allow list, the last step fails with \"403 Invalid app registration\".",
        source: {
          label: "Minecraft Help Center",
          href: "https://help.minecraft.net/hc/en-us/articles/16254801392141-Java-Edition-Game-Service-API-Review-or-Application-Process"
        }
      },
      {
        text: "Launcher developers report getting rejected without being told why.",
        source: { label: "Example", href: "https://github.com/KomorebiLauncher/KomorebiLauncher/issues/5" }
      },
      {
        text: "Your app ends up holding the player's Minecraft token. With it you can change their name and skin and join servers as them for 24 hours, and a refresh token stretches that to 90 days.",
        source: { label: "Minecraft Wiki", href: "https://minecraft.wiki/w/Microsoft_authentication" }
      },
      {
        text: "Whoever gets that token has the account. It's how accounts get ratted: malware aimed at Hypixel SkyBlock players steals the token, logs in as them and takes their coins and items.",
        source: { label: "WeirdUtils analysis", href: "https://blog.mmpa.info/posts/weirdutils" }
      },
      {
        text: "Hypixel won't give any of it back. Their support can't restore lost SkyBlock items, coins or progress.",
        source: {
          label: "Hypixel Support",
          href: "https://support.hypixel.net/hc/en-us/articles/360019584000-Hypixel-SkyBlock-Lost-Items"
        }
      },
      {
        text: "Some players can't get through at all. Accounts without an Xbox profile, child accounts and some countries hit XSTS errors like 2148916233 and 2148916238.",
        source: { label: "Minecraft Wiki", href: "https://minecraft.wiki/w/Microsoft_authentication" }
      }
    ]
  },
  {
    id: "minecraftauth-me",
    name: "MinecraftAuth.me",
    url: "https://minecraftauth.me",
    summary:
      "Links Minecraft accounts to Discord, Twitch, Patreon and YouTube, mostly so creators can reward their followers and supporters. Good docs, with client libraries and server plugins.",
    points: [
      {
        text: "It isn't an OAuth or OpenID Connect provider. You use its own REST API and consent flow, which hands back a signed JWT that lasts 10 minutes, so login libraries can't use it as is.",
        source: { label: "Docs", href: "https://minecraftauth.me/developers/docs/access-requests" }
      },
      {
        text: "Linking with Microsoft asks for XboxLive.signin and offline_access, the same access a Minecraft launcher gets. Players can join its server for a code instead."
      },
      {
        text: "Linked accounts are public unless the player changes that, so anyone with a UUID can look up the player's Discord and Twitch IDs.",
        source: { label: "Privacy docs", href: "https://minecraftauth.me/developers/docs/privacy" }
      }
    ]
  },
  {
    id: "mc-auth-net",
    name: "MCAuth",
    url: "https://mc-auth.net",
    summary:
      "New in 2026. Players join a server for a code, or a mod proves they own the account from inside the game. It uses PKCE and can hand back a short-lived signed token.",
    points: [
      {
        text: "The token endpoint returns the player's UUID and username where an access token should be, so standard OAuth and OpenID Connect libraries don't work with it.",
        source: { label: "Docs", href: "https://mc-auth.net/docs" }
      },
      {
        text: "Players don't get an account, so there's nothing to manage or revoke, and each sign-in covers one Minecraft account."
      },
      { text: "We couldn't find out who runs it, and the code isn't public." }
    ]
  },
  {
    id: "minecraft-id",
    name: "MinecraftID",
    url: "https://minecraft.id",
    summary:
      "One of the oldest, running since 2017. Players join a server for a code and the site gives you back their username and UUID.",
    points: [
      {
        text: "Nothing new has been added since 2021.",
        source: { label: "Commits", href: "https://github.com/MC-Auth/api.minecraft.id/commits" }
      },
      { text: "There's no app registration, consent screen or OAuth." },
      { text: "Its Minecraft server was offline when we checked in December 2026." }
    ]
  }
];

export const features: Feature[] = [
  {
    label: "How the player proves ownership",
    goodWhen: true,
    values: {
      "mc-id": "Joins a server",
      "mc-auth-com": "Joins a server",
      microsoft: "Microsoft sign-in",
      "minecraftauth-me": "Microsoft sign-in or joins a server",
      "mc-auth-net": "Joins a server or a mod",
      "minecraft-id": "Joins a server"
    }
  },
  {
    label: "Your app can act as the player",
    goodWhen: false,
    values: {
      "mc-id": false,
      "mc-auth-com": false,
      microsoft: true,
      "minecraftauth-me": false,
      "mc-auth-net": false,
      "minecraft-id": false
    }
  },
  {
    label: "Approval needed before you can use it",
    goodWhen: false,
    values: {
      "mc-id": false,
      "mc-auth-com": false,
      microsoft: "Yes, by Mojang",
      "minecraftauth-me": false,
      "mc-auth-net": false,
      "minecraft-id": false
    }
  },
  {
    label: "Works with standard OpenID Connect libraries",
    goodWhen: true,
    values: {
      "mc-id": true,
      "mc-auth-com": "OAuth 2.0 only",
      microsoft: "Microsoft part only",
      "minecraftauth-me": false,
      "mc-auth-net": false,
      "minecraft-id": false
    }
  },
  {
    label: "Signed ID token",
    goodWhen: true,
    values: {
      "mc-id": "EdDSA",
      "mc-auth-com": false,
      microsoft: "Microsoft account only",
      "minecraftauth-me": "Custom JWT",
      "mc-auth-net": "Optional",
      "minecraft-id": false
    }
  },
  {
    label: "PKCE",
    goodWhen: true,
    values: {
      "mc-id": "Required",
      "mc-auth-com": false,
      microsoft: true,
      "minecraftauth-me": "n/a",
      "mc-auth-net": "Required",
      "minecraft-id": "n/a"
    }
  },
  {
    label: "Refresh tokens",
    goodWhen: true,
    values: {
      "mc-id": true,
      "mc-auth-com": false,
      microsoft: true,
      "minecraftauth-me": false,
      "mc-auth-net": false,
      "minecraft-id": false
    }
  },
  {
    label: "Data your app gets",
    goodWhen: true,
    values: {
      "mc-id": "Minecraft accounts, email, Discord",
      "mc-auth-com": "UUID, name, skin",
      microsoft: "UUID, name, skin",
      "minecraftauth-me": "Minecraft profile, Discord, Twitch, Patreon, YouTube",
      "mc-auth-net": "UUID, name",
      "minecraft-id": "UUID, name"
    }
  },
  {
    label: "Several Minecraft accounts per user",
    goodWhen: true,
    values: {
      "mc-id": true,
      "mc-auth-com": false,
      microsoft: "One per Microsoft account",
      "minecraftauth-me": "Not documented",
      "mc-auth-net": false,
      "minecraft-id": false
    }
  },
  {
    label: "Players can see and revoke apps",
    goodWhen: true,
    values: {
      "mc-id": true,
      "mc-auth-com": false,
      microsoft: "Through Microsoft",
      "minecraftauth-me": true,
      "mc-auth-net": false,
      "minecraft-id": false
    }
  },
  {
    label: "Server-to-server (headless) API",
    goodWhen: true,
    values: {
      "mc-id": true,
      "mc-auth-com": "Undocumented",
      microsoft: false,
      "minecraftauth-me": true,
      "mc-auth-net": "Mod flow",
      "minecraft-id": true
    }
  },
  {
    label: "Open source",
    goodWhen: true,
    values: {
      "mc-id": "GPL-3.0",
      "mc-auth-com": "LGPL-3.0",
      microsoft: false,
      "minecraftauth-me": "Plugins only",
      "mc-auth-net": false,
      "minecraft-id": "MIT"
    }
  },
  {
    label: "Price",
    goodWhen: true,
    values: {
      "mc-id": "Free",
      "mc-auth-com": "Free",
      microsoft: "Free",
      "minecraftauth-me": "Free",
      "mc-auth-net": "Not published",
      "minecraft-id": "Free"
    }
  }
];

export const otherProjects = [
  {
    name: "Aristois Minecraft OAuth",
    href: "https://auth.aristois.net",
    note: "A small REST API that swaps a code for a player's UUID."
  },
  {
    name: "MC-OAuth",
    href: "https://mc-oauth.andcool.ru",
    note: "Open-source code-to-UUID API that you can also host yourself."
  },
  {
    name: "keycloak-minecraft-idp",
    href: "https://github.com/groundsgg/keycloak-minecraft-idp",
    note: "Adds Microsoft-based Minecraft sign-in to your own Keycloak. Mojang still has to approve your app."
  },
  {
    name: "GeyserMC Global Linking",
    href: "https://link.geysermc.org",
    note: "Links a Bedrock account to a Java one. It doesn't sign anyone in."
  }
];

export const shortcomings = [
  "It only works for Java Edition, so Bedrock players can't verify.",
  "Players have to open Minecraft and join a server, which takes longer than clicking through a Microsoft sign-in.",
  "Accounts that can't play online can't verify either. That covers child accounts with multiplayer turned off, players banned from multiplayer and demo accounts."
];
