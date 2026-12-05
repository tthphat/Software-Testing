#!/usr/bin/env node
/**
 * Seed 500+ Test Users via Public API (POST /api/register)
 * Strictly complies with SUT Immutability Rule (Zero-Modification Policy):
 * Does NOT touch eshop-sut/ source code or database.sqlite directly.
 *
 * Usage:
 *   node seed_users.mjs [base_url]           # Kiểm tra & seed các tài khoản còn thiếu từ users.csv
 *   node seed_users.mjs [base_url] --force   # Bỏ qua kiểm tra login, đăng ký thẳng toàn bộ users.csv
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const args = process.argv.slice(2);
const FORCE = args.includes('--force');
const BASE_URL = args.find((a) => a.startsWith('http')) || 'http://localhost:3000';
const csvPath = path.join(__dirname, 'users.csv');

if (!fs.existsSync(csvPath)) {
  console.error(`❌ Không tìm thấy file ${csvPath}`);
  process.exit(1);
}

const lines = fs
  .readFileSync(csvPath, 'utf-8')
  .split('\n')
  .slice(1)
  .map((l) => l.trim())
  .filter(Boolean);

console.log(`🔄 Đang xử lý ${lines.length} tài khoản từ users.csv vào ${BASE_URL} (mode: ${FORCE ? 'FORCE' : 'SAFE CHECK'})...`);

let created = 0;
let existed = 0;
let locked = 0;
let failed = 0;

async function processUser(line) {
  const [email, password] = line.split(',');
  const name = email.split('@')[0];

  if (!FORCE) {
    const loginRes = await fetch(`${BASE_URL}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (loginRes.ok) {
      existed++;
      return;
    }

    // Nếu HTTP 403 nghĩa là tài khoản đã tồn tại nhưng đang bị khóa (3-fail lockout)
    if (loginRes.status === 403) {
      locked++;
      return;
    }
  }

  const regRes = await fetch(`${BASE_URL}/api/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });

  if (regRes.ok) {
    created++;
  } else {
    failed++;
  }
}

const BATCH_SIZE = 25;
try {
  for (let i = 0; i < lines.length; i += BATCH_SIZE) {
    const batch = lines.slice(i, i + BATCH_SIZE);
    await Promise.all(batch.map(processUser));
    if (Math.min(i + BATCH_SIZE, lines.length) % 100 === 0 || i + BATCH_SIZE >= lines.length) {
      console.log(`  ... Đã xử lý ${Math.min(i + BATCH_SIZE, lines.length)}/${lines.length} tài khoản`);
    }
  }
} catch (err) {
  console.error(`❌ Lỗi kết nối tới ${BASE_URL} (${err.message}). Hãy chắc chắn backend đang chạy!`);
  process.exit(1);
}

console.log(`\n✅ Hoàn tất seed tài khoản:`);
console.log(`   - Đã tồn tại trước đó: ${existed}`);
console.log(`   - Đăng ký mới thành công: ${created}`);
console.log(`   - Đang bị khóa (403 Lockout): ${locked}`);
console.log(`   - Thất bại: ${failed}`);

