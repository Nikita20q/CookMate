import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const installer = join(dirname(fileURLToPath(import.meta.url)), "install-dependencies.mjs");

for (const alwaysFail of [false, true]) {
    test(alwaysFail ? "all registries failed -> nonzero exit" : "mirror failed -> official registry", {
        skip: process.platform === "win32", // Docker and CI use Linux executables.
    }, () => {
        const directory = mkdtempSync(join(tmpdir(), "cookmate-npm-"));
        try {
            const callsPath = join(directory, "calls.jsonl");
            writeFileSync(join(directory, "npm"), `#!/usr/bin/env node
const fs = require('node:fs');
fs.appendFileSync(process.env.NPM_CALLS, JSON.stringify(process.argv.slice(2)) + '\\n');
process.exit(process.env.NPM_FAIL_ALL === '1' ? 2 : Number(process.argv.some(x => x.includes('npmmirror'))));
`, { mode: 0o755 });
            const result = spawnSync(process.execPath, [installer], {
                env: {
                    ...process.env,
                    PATH: directory + ":" + process.env.PATH,
                    NPM_CALLS: callsPath,
                    NPM_FAIL_ALL: alwaysFail ? "1" : "0",
                },
                encoding: "utf8",
            });
            assert.equal(result.status, alwaysFail ? 2 : 0, result.stderr);
            const calls = readFileSync(callsPath, "utf8").trim().split("\n").map(JSON.parse);
            assert.equal(calls.length, 2);
            assert.equal(calls[0][0], "ci");
            assert.equal(calls[1][0], "ci");
            assert.match(calls[0][1], /registry\.npmmirror\.com/);
            assert.match(calls[1][1], /registry\.npmjs\.org/);
        } finally {
            rmSync(directory, { recursive: true, force: true });
        }
    });
}