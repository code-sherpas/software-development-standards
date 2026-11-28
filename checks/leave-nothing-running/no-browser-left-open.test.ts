import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// Why this test exists.
//
// This is the automated check of «Leave Nothing Running» for browsers: on
// 2026-10-28 `browser_close` left a Chromium window and its Playwright worker
// open on the developer's screen. What it must tell apart is narrow — a
// browser THIS session opened, visible or headless, and never another
// session's, even one working in the same checkout — and a mistake
// either way is silent: it never fires, or it points an agent at somebody
// else's window. The process table is injected through
// BROWSER_GUARD_PROCESSES, one `pid<TAB>ppid<TAB>session<TAB>command line` per
// line, where the session is the `CLAUDE_CODE_SESSION_ID` in that process's
// environment, or `-` for none. A check reports what it finds as plain text
// on stdout and nothing otherwise; interrupting the hand-back once and only
// warning after that is the runner's job, tested where the runner lives.

const CHECK = join(dirname(fileURLToPath(import.meta.url)), "no-browser-left-open.sh");
const CHROME = "/home/someone/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome";
const HEADLESS_SHELL =
  "/home/someone/.cache/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell";
const MAC_CHROMIUM =
  "/Users/someone/Library/Caches/ms-playwright/chromium-1248/chrome-mac/Chromium.app/Contents/MacOS/Chromium";

const THIS_SESSION = "821b8d62-63eb-4657-a5fc-9b5ecec50eb8";
const ANOTHER_SESSION = "6f7d933c-7253-48f3-87b9-777b429d1987";

/**
 * Two Claude Code sessions in the same checkout, each with a Playwright MCP
 * server and its worker. Playwright gives the browsers it launches a filtered
 * environment, so a browser row carries no session of its own.
 */
const SESSIONS = [
  row(1, 0, "-", "/sbin/init"),
  row(10, 1, "-", "/usr/bin/zsh -l"),
  row(100, 10, "-", "claude --resume abc"),
  row(110, 100, THIS_SESSION, "pnpm exec playwright run-test-mcp-server"),
  row(111, 110, THIS_SESSION, "node playwright/lib/worker"),
  row(200, 10, "-", "claude"),
  row(210, 200, ANOTHER_SESSION, "pnpm exec playwright run-test-mcp-server"),
  row(211, 210, ANOTHER_SESSION, "node playwright/lib/worker"),
];

function row(pid: number, ppid: number, session: string, args: string): string {
  return `${pid}\t${ppid}\t${session}\t${args}`;
}

function runCheck(
  processes: string[],
  input: object = { session_id: THIS_SESSION, hook_event_name: "Stop" },
): { status: number | null; output: string } {
  const result = spawnSync("bash", [CHECK], {
    input: JSON.stringify(input),
    env: { ...process.env, BROWSER_GUARD_PROCESSES: [...SESSIONS, ...processes].join("\n") },
    encoding: "utf8",
  });
  return { status: result.status, output: result.stdout };
}

describe("no-browser-left-open check", () => {
  it("reports a browser this session opened that is still running", () => {
    const { status, output: reason } = runCheck([row(41, 111, "-", `${CHROME} --user-data-dir=/tmp/x`)]);

    assert.equal(status, 0);
    assert.match(reason, /PID 41/);
    // What was found, not the rule: the runner puts the standard's name and
    // link in front of it.
    assert.match(reason, /^A Playwright browser this session opened is still running/);
    // A decision, not an order: a window still needed stays open, said in the reply.
    assert.match(reason, /If nothing needs it, close it/);
    assert.match(reason, /If you keep it, say in your reply which browser and why/);
  });

  for (const [description, processes] of [
    [
      "by a script whose launcher detached from the session's shell",
      [
        row(31, 1, THIS_SESSION, "node ts-node record.ts"),
        row(42, 31, "-", `${CHROME} --no-first-run`),
      ],
    ],
    ["on a Mac", [row(42, 111, "-", `${MAC_CHROMIUM} --no-first-run`)]],
    // Headless counts since agents' browser tools start headless by default: the
    // browser `browser_close` leaves behind is then one nobody sees.
    ["headless, as an agent's browser tool now starts it", [row(46, 111, "-", `${CHROME} --headless --no-sandbox`)]],
    ["as Chromium's headless shell", [row(46, 111, "-", `${HEADLESS_SHELL} --headless`)]],
  ] as const) {
    it(`reports a browser opened ${description}`, () => {
      const { output } = runCheck([...processes]);

      assert.match(output, /^A Playwright browser this session opened/);
    });
  }

  for (const [description, processes] of [
    ["nothing is open", []],
    ["the browser belongs to another session in the same checkout", [row(43, 211, "-", CHROME)]],
    [
      "the browser was launched by another session inside this one's process tree",
      [row(32, 111, ANOTHER_SESSION, "node other.ts"), row(44, 32, "-", CHROME)],
    ],
    ["no ancestor says which session opened it", [row(45, 1, "-", CHROME)]],
    ["it is one of the browser's own children", [row(47, 111, "-", `${CHROME} --type=renderer`)]],
    ["it is the crash reporter", [row(48, 111, "-", `${CHROME}_crashpad_handler --monitor-self`)]],
    ["it is not Playwright's", [row(49, 111, "-", "/usr/bin/google-chrome --no-first-run")]],
  ] as const) {
    it(`reports nothing when ${description}`, () => {
      const { status, output } = runCheck([...processes]);

      assert.equal(status, 0);
      assert.equal(output.trim(), "");
    });
  }

  it("names every browser this session left open, and none of the others", () => {
    const { output } = runCheck([
      row(52, 111, "-", CHROME),
      row(51, 111, "-", CHROME),
      row(53, 211, "-", CHROME),
    ]);

    assert.match(output, /PID 51, 52\)/);
  });

  it("reads this machine's real process table without failing, on Linux and on macOS", () => {
    // No injected table: `ps`, and `/proc` or `ps -E`, run for real. A session
    // that cannot exist owns no browser, so the check reports nothing.
    const result = spawnSync("bash", [CHECK], {
      input: JSON.stringify({ session_id: "no-such-session", hook_event_name: "Stop" }),
      env: { ...process.env, BROWSER_GUARD_PROCESSES: "" },
      encoding: "utf8",
    });

    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout.trim(), "");
    assert.equal(result.stderr.trim(), "");
  });

  it("asks the other session's agent, not this one, about the other session's browser", () => {
    const { output } = runCheck([row(54, 211, "-", CHROME)], {
      session_id: ANOTHER_SESSION,
      hook_event_name: "Stop",
    });

    assert.match(output, /PID 54/);
  });
});
