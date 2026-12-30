import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

const { version } = JSON.parse(readFileSync("package.json", "utf8"));

if (!version) {
  throw new Error("package.json version is missing");
}

// Publish runs on every push to main without changesets; skip versions already released.
try {
  execSync(`gh release view v${version}`, { stdio: "ignore" });
  console.log(`Release v${version} already exists, skipping.`);
  process.exit(0);
} catch {}

const changes = readFileSync("CHANGELOG.md", "utf8")
  .split(/^## /m)
  .find((section) => section.startsWith(`${version}\n`))
  ?.slice(version.length)
  .trim();
const link = "See full changelog: https://github.com/Tonantzintla/MC-ID/blob/main/CHANGELOG.md";

execSync("./gradlew build", { cwd: "plugin", stdio: "inherit" });

execSync("cp plugin/build/libs/*-all.jar plugin/build/libs/mc-id-auth-latest.jar", {
  stdio: "inherit"
});

// The notes go through stdin because a changelog can contain backticks, which a shell would run.
execSync(
  `gh release create v${version} ` +
    "plugin/build/libs/*-all.jar " +
    "plugin/build/libs/mc-id-auth-latest.jar " +
    `--title "v${version}" --notes-file -`,
  { input: changes ? `${changes}\n\n${link}` : link, stdio: ["pipe", "inherit", "inherit"] }
);
