type Token = {
  name: string;
  hex: string;
};

const paper0: Token = { name: "--paper-0", hex: "#F5EFE0" };
const paper1: Token = { name: "--paper-1", hex: "#EDE4CE" };
const paper2: Token = { name: "--paper-2", hex: "#E2D5B6" };

const textTokens: Token[] = [
  { name: "--ink-900", hex: "#2A2116" },
  { name: "--ink-700", hex: "#4C3D2C" },
  { name: "--ink-500", hex: "#6B583F" },
  { name: "--indigo-700", hex: "#2F3A56" },
  { name: "--oxblood-600", hex: "#7C2D26" },
];

const displayExceptions: Token[] = [{ name: "--gold-500", hex: "#A98435" }];

function channel(value: number): number {
  const srgb = value / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const normalized = hex.replace("#", "");
  const r = Number.parseInt(normalized.slice(0, 2), 16);
  const g = Number.parseInt(normalized.slice(2, 4), 16);
  const b = Number.parseInt(normalized.slice(4, 6), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(foreground: Token, background: Token): number {
  const a = luminance(foreground.hex);
  const b = luminance(background.hex);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

const failures: string[] = [];

for (const foreground of textTokens) {
  for (const background of [paper0, paper1, paper2]) {
    const ratio = contrast(foreground, background);
    if (ratio < 4.5) {
      failures.push(
        `${foreground.name} on ${background.name} is ${ratio.toFixed(2)}:1; expected >= 4.5:1`,
      );
    }
  }
}

for (const foreground of displayExceptions) {
  const ratio = contrast(foreground, paper0);
  if (ratio < 3) {
    failures.push(
      `${foreground.name} on ${paper0.name} is ${ratio.toFixed(2)}:1; expected >= 3:1 for display-only use`,
    );
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("contrast gate passed");
