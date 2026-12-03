import { cp, rm } from "node:fs/promises";
import { join } from "node:path";
import { DIST_DIR } from "../../paths";

const PROJECT_DIR = join(import.meta.dir, "site");

// `output: "export"` writes the site to out/
export async function buildNextContender(): Promise<void> {
    const build = Bun.spawn(["bunx", "next", "build"], {
        cwd: PROJECT_DIR,
        env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
        stdout: "inherit",
        stderr: "inherit",
    });
    if ((await build.exited) !== 0) throw new Error("next build failed");
    await rm(join(DIST_DIR, "next"), { recursive: true, force: true });
    await cp(join(PROJECT_DIR, "out"), join(DIST_DIR, "next"), { recursive: true });
}
