import { z } from "zod";

export const MinecraftUUIDStrictSchema = z
  .string()
  .regex(/^[0-9a-f]{32}$/, "UUID must be 32 lowercase hexadecimal characters")
  .meta({
    title: "Minecraft UUID (Strict)",
    description: "Unique identifier for a Minecraft player (no hyphens allowed)",
    examples: ["069a79f444e94726a5befca90e38aaf5"]
  });

export const MinecraftUUIDSchema = z
  .preprocess((val) => (typeof val === "string" ? val.replace(/-/g, "").toLowerCase() : val), z.string())
  .pipe(MinecraftUUIDStrictSchema)
  .meta({
    title: "Minecraft UUID",
    description: "Unique identifier for a Minecraft player",
    examples: ["069a79f444e94726a5befca90e38aaf5"]
  });

export const VerificationCodeSchema = z
  .string()
  .regex(/^\d{6}$/, "Code must be exactly 6 digits")
  .meta({
    title: "Verification Code",
    description: "Numeric verification code displayed to the player",
    examples: ["123456"]
  });
