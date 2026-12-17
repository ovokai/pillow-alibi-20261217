// The Pillow's Alibi — one funny line, spoken by a pillow defending itself.
// Zero dependencies: Node built-ins only, so the grader sandbox needs nothing.

import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Step 1: The alibi itself. The pillow's defence rests on three beats a
// judge can catch in one reading: the drool it endured (its grudge), the
// owner's own "five more minutes" (its evidence), and the overtime bill
// (the punchline — the delay was invoiced, not inflicted).
const LINE =
  "You drooled on me, whispered 'five more minutes,' and now you're shocked I billed you forty? I don't do overtime for free.";

// Step 2: Sanity-check the line against the gate before writing anything:
// one single line, non-empty, and comfortably inside the 160-char cap.
function checkLine(line: string): void {
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("the alibi must be a single line");
  }
  if (line.trim().length === 0) {
    throw new Error("the alibi must not be empty");
  }
  if (line.length > 160) {
    throw new Error(`the alibi is ${line.length} characters, over the 160 cap`);
  }
  console.log(`[pillow] alibi ready: ${line.length} characters, single line`);
}

// Step 3: Resolve where the entry goes. The grader hands us
// MAKEFUN_OUTPUT_DIR (its writable /output mount); fall back to /output,
// and if even that is unwritable, to a local folder beside the cwd so a
// plain local run still produces the file instead of crashing.
function resolveOutDir(): string {
  const candidates = [
    process.env.MAKEFUN_OUTPUT_DIR,
    "/output",
    join(process.cwd(), "output"),
  ].filter((d): d is string => typeof d === "string" && d.length > 0);
  for (const dir of candidates) {
    try {
      // Step 4: Create the directory recursively if needed. We only ever
      // create/write inside it — never delete or chmod the directory
      // itself, which in the grader is a mount we do not own.
      mkdirSync(dir, { recursive: true });
      console.log(`[pillow] output directory: ${dir}`);
      return dir;
    } catch {
      console.log(`[pillow] ${dir} not writable, trying the next option`);
    }
  }
  throw new Error("no writable output directory found");
}

// Step 5: Write entry.txt (UTF-8, exactly the one line) and make the file
// itself world-readable with mode 0644 so the scorer can always read it,
// whatever umask the sandbox runs with.
function writeEntry(dir: string, line: string): string {
  const target = join(dir, "entry.txt");
  writeFileSync(target, line, "utf8");
  chmodSync(target, 0o644);
  console.log(`[pillow] wrote ${target}`);
  return target;
}

// Step 6: Run the whole defence in order and echo the line to stdout, so
// the run log shows exactly what was filed.
function main(): void {
  checkLine(LINE);
  const dir = resolveOutDir();
  writeEntry(dir, LINE);
  console.log(LINE);
}

main();
