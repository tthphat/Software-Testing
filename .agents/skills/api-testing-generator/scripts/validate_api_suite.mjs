#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--cases' && argv[i + 1]) args.cases = argv[++i];
    else if (argv[i] === '--collection' && argv[i + 1]) args.collection = argv[++i];
  }
  return args;
}

const args = parseArgs(process.argv);
if (!args.cases) {
  console.error('Usage: node validate_api_suite.mjs --cases <dir> [--collection <collection.json>]');
  process.exit(1);
}

let errors = 0;
let warnings = 0;

console.log('========================================================================');
console.log('🔍 CSC13003 HW06 - API TESTING SUITE VALIDATOR');
console.log('========================================================================');

const casesDir = path.resolve(args.cases);
const files = fs.readdirSync(casesDir).filter((f) => f.endsWith('.json')).sort();

if (files.length < 3) {
  console.error(`❌ Expected >= 3 API case files (Pool A, B, C), found ${files.length}`);
  errors++;
}

for (const file of files) {
  const data = JSON.parse(fs.readFileSync(path.join(casesDir, file), 'utf8'));
  const cases = Array.isArray(data) ? data : (data.test_cases || []);
  const aiCount = cases.filter((c) => c.source !== 'human_extended').length;
  const extCount = cases.filter((c) => c.source === 'human_extended').length;
  const categories = new Set(cases.map((c) => (c.category || '').toLowerCase()));
  const unaudited = cases.filter((c) => !['VALID', 'INVALID', 'INCOMPLETE', 'EXTENDED'].includes(c.audit_label));

  console.log(`\n📄 [${file}] Total: ${cases.length} (AI: ${aiCount}, Human Extended: ${extCount})`);
  if (aiCount < 35) {
    console.error(`  ❌ AI-generated cases (${aiCount}) < target 35`);
    errors++;
  } else {
    console.log(`  ✅ AI-generated target met (${aiCount} >= 35)`);
  }
  if (extCount < 5) {
    console.error(`  ❌ Human-extended cases (${extCount}) < minimum 5`);
    errors++;
  } else {
    console.log(`  ✅ Human-extended minimum met (${extCount} >= 5)`);
  }
  if (unaudited.length > 0) {
    console.error(`  ❌ Found ${unaudited.length} cases missing audit_label (VALID/INVALID/INCOMPLETE/EXTENDED)`);
    errors++;
  } else {
    console.log('  ✅ All cases have audit labels.');
  }
  const hasDomain = [...categories].some((c) => c.includes('domain'));
  const hasSecurity = [...categories].some((c) => c.includes('security'));
  const hasSchema = [...categories].some((c) => c.includes('schema'));
  if (!hasDomain || !hasSecurity || !hasSchema) {
    console.warn(`  ⚠️  Missing one of core categories (Domain/Security/Schema). Found: ${[...categories].join(', ')}`);
    warnings++;
  } else {
    console.log(`  ✅ Categories covered: ${[...categories].join(', ')}`);
  }
}

if (args.collection) {
  const col = JSON.parse(fs.readFileSync(path.resolve(args.collection), 'utf8'));
  const pre = (col.event || []).find((e) => e.listen === 'prerequest');
  const preCode = pre?.script?.exec?.join('\n') || '';
  console.log(`\n📦 Inspecting Postman Collection: ${args.collection}`);
  if (!preCode.includes('X-Student-Id')) {
    console.error('  ❌ Collection missing Pre-request Script injecting X-Student-Id (§11)');
    errors++;
  } else {
    console.log('  ✅ Collection Pre-request Script injects X-Student-Id header.');
  }
}

console.log('\n========================================================================');
if (errors === 0) {
  console.log(`🏁 VALIDATION COMPLETED: PASSED ✅ (0 Errors, ${warnings} Warnings)`);
} else {
  console.error(`🏁 VALIDATION FAILED: ${errors} Error(s), ${warnings} Warning(s)`);
  process.exit(1);
}

