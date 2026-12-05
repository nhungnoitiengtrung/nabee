// tools/check_layers.mjs — S01: Architecture Guard (Unidirectional 5-layer rule + max file length)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const LAYER_RANK = {
  core: 0,
  data: 1,
  domain: 2,
  services: 3,
  world: 4,
  ui: 4,
  fx: 4
};

export const MAX_LINES = 300;

export function getLayerOfPath(relPosixPath) {
  const m = relPosixPath.match(/^js\/([^/]+)\//);
  if (!m) return null;
  return Object.prototype.hasOwnProperty.call(LAYER_RANK, m[1]) ? m[1] : null;
}

export function extractImports(sourceText) {
  const imports = [];
  const re = /(?:import|export)\s+(?:[^'"]*?from\s+)?['"]([^'"]+)['"]/g;
  let m;
  while ((m = re.exec(sourceText)) !== null) {
    imports.push(m[1]);
  }
  return imports;
}

export function checkSourceViolations(relPosixPath, sourceText, maxLines = MAX_LINES) {
  const violations = [];
  const lines = sourceText.split(/\r?\n/);
  if (lines.length > maxLines) {
    violations.push(`${relPosixPath}: exceeds max ${maxLines} lines (${lines.length})`);
  }

  const fromLayer = getLayerOfPath(relPosixPath);
  if (!fromLayer) return violations;

  const fromRank = LAYER_RANK[fromLayer];
  const fromDir = path.posix.dirname(relPosixPath);

  for (const spec of extractImports(sourceText)) {
    if (!spec.startsWith('.')) continue;
    const resolved = path.posix.normalize(path.posix.join(fromDir, spec));
    const toLayer = getLayerOfPath(resolved);
    if (!toLayer) continue;

    const toRank = LAYER_RANK[toLayer];
    if (toRank > fromRank) {
      violations.push(
        `${relPosixPath}: forbidden upward import '${spec}' (${fromLayer}[${fromRank}] -> ${toLayer}[${toRank}])`
      );
    }
  }
  return violations;
}

function walkJsFiles(dir, rootDir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkJsFiles(full, rootDir, out);
    } else if (entry.isFile() && entry.name.endsWith('.js')) {
      const rel = path.relative(rootDir, full).split(path.sep).join('/');
      out.push({ full, rel });
    }
  }
  return out;
}

export function runLayerCheck(rootDir) {
  const jsRoot = path.join(rootDir, 'js');
  const files = walkJsFiles(jsRoot, rootDir);
  const allViolations = [];
  for (const { full, rel } of files) {
    const text = fs.readFileSync(full, 'utf8');
    allViolations.push(...checkSourceViolations(rel, text));
  }
  return { checkedCount: files.length, violations: allViolations };
}

// CLI entry point
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const { checkedCount, violations } = runLayerCheck(rootDir);
  if (violations.length > 0) {
    console.error('LAYER CHECK FAILED:');
    for (const v of violations) console.error('  -', v);
    process.exit(1);
  }
  console.log(`OK: Layer check passed (${checkedCount} js file(s) inspected, 0 violations).`);
}
