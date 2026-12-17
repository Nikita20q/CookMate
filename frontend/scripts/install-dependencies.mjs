import { spawnSync } from "node:child_process";

const registries = [
    "https://registry.npmmirror.com/",
    "https://registry.npmjs.org/",
];
let status = 1;
for (const registry of registries) {
    console.log(`Installing locked dependencies from ${registry}`);
    const result = spawnSync("npm", ["ci", `--registry=${registry}`], {
        stdio: "inherit",
        shell: process.platform === "win32",
    });
    if (result.error) {
        console.error(result.error.message);
        process.exit(1);
    }
    status = result.status ?? 1;
    if (status === 0) process.exit(0);
    if (result.signal) process.exit(1);
    if (registry !== registries.at(-1)) {
        console.warn("Dependency installation failed; trying the next registry.");
    }
}
process.exit(status);