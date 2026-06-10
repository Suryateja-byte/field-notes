import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const root = join(process.cwd(), ".next", "static");
const sentinel = '"__server_only__":"corpus-v1"';
const compactSentinel = sentinel.replaceAll(" ", "");

function* files(dir) {
  if (!existsSync(dir)) {
    return;
  }

  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    const stat = statSync(path);
    if (stat.isDirectory()) {
      yield* files(path);
    } else {
      yield path;
    }
  }
}

const leaks = [];

for (const file of files(root)) {
  const contents = readFileSync(file, "utf8");
  if (contents.includes(sentinel) || contents.replaceAll(" ", "").includes(compactSentinel)) {
    leaks.push(file);
  }
}

if (leaks.length > 0) {
  console.error(`corpus sentinel leaked into client bundle:\n${leaks.join("\n")}`);
  process.exit(1);
}

console.log("corpus client-bundle gate passed");
