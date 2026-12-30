import { randomUUID } from "node:crypto";
import { building, dev } from "$app/env";
import { USESEND_API_KEY, USESEND_BASE_URL } from "$app/env/private";
import { PUBLIC_BASE_URL } from "$app/env/public";
import { Renderer, toPlainText } from "@better-svelte-email/server";
import ky, { HTTPError } from "ky";
import type { ComponentProps } from "svelte";
import type ActionEmail from "#lib/emails/ActionEmail.svelte";

const renderer = new Renderer();

if (!dev && !building && !(USESEND_API_KEY && USESEND_BASE_URL)) {
  console.error(
    "[Mail] USESEND_API_KEY or USESEND_BASE_URL is not set: verification and password reset mails will fail."
  );
}

async function sendEmail(to: string, subject: string, content: Omit<ComponentProps<typeof ActionEmail>, "baseUrl">) {
  if (dev) return console.info(`[dev] Mail not sent: ${subject}\n${content.url}`);
  if (!USESEND_API_KEY || !USESEND_BASE_URL) throw new Error("USESEND_API_KEY or USESEND_BASE_URL is not set");

  // Loaded on use, because the CLI behind `pnpm auth:generate` imports this module and can't compile Svelte.
  const { default: ActionEmail } = await import("#lib/emails/ActionEmail.svelte");
  const html = await renderer.render(ActionEmail, { props: { ...content, baseUrl: PUBLIC_BASE_URL } });

  try {
    await ky.post(`${USESEND_BASE_URL}/api/v1/emails`, {
      headers: { Authorization: `Bearer ${USESEND_API_KEY}`, "Idempotency-Key": randomUUID() },
      json: { to, from: "MC-ID <no-reply@mc-id.com>", subject, html, text: toPlainText(html) },
      retry: { methods: ["post"], retryOnTimeout: true },
      totalTimeout: 30_000
    });
  } catch (error) {
    // eslint-disable-next-line preserve-caught-error -- ky's error holds the request, so logs would show the API key and the link.
    throw new Error(
      `useSend did not accept the mail: ${error instanceof HTTPError ? `${error.response.status} ${JSON.stringify(error.data)}` : error}`
    );
  }
}

export const sendVerificationEmail = (email: string, url: string) =>
  sendEmail(email, "Verify your MC-ID email address", {
    url,
    preview: "Verify your email address for MC-ID",
    heading: "Verify your email address",
    intro: "Click the button to confirm this email address for your MC-ID account.",
    action: "Verify email",
    note: "If you did not ask for this, ignore this email."
  });

export const sendPasswordResetEmail = (email: string, url: string) =>
  sendEmail(email, "Reset your MC-ID password", {
    url,
    preview: "Reset your password for MC-ID",
    heading: "Reset your password",
    intro: "We received a request to reset the password of your MC-ID account. Click the button to choose a new one.",
    action: "Reset password",
    note: "If you did not ask for this, ignore this email. Your password stays the same."
  });

export const sendEmailChangeConfirmation = (email: string, newEmail: string, url: string) =>
  sendEmail(email, "Confirm the new email address for your MC-ID account", {
    url,
    preview: "Confirm the new email address for your MC-ID account",
    heading: "Confirm your new email address",
    intro: `We received a request to change the email address of your MC-ID account to ${newEmail}. Click the button to approve it. We then send a verification link to the new address.`,
    action: "Approve change",
    note: "If you did not ask for this, do not click the button. Change your password, because someone else may be logged in to your account."
  });
