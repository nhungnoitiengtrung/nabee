import test from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import {
  createLocalCertificate,
  signVoucherPayload,
  parseAndVerifyToken
} from '../js/domain/voucher.js';

const subtle = webcrypto.subtle;

test('S48: createLocalCertificate roundtrips cleanly and catches tampered characters', async () => {
  const token = createLocalCertificate({
    playerId: 'NB-7K9P-2M',
    bossId: 'boss_macvien_hsk1',
    certificateCode: 'HSK1-MV',
    percent: 88,
    nowMs: Date.UTC(2026, 11, 5, 10, 0, 0)
  });

  const ok = await parseAndVerifyToken(token, { subtle });
  assert.equal(ok.valid, true);
  assert.equal(ok.kind, 'local_receipt');
  assert.equal(ok.payload.pid, 'NB-7K9P-2M');
  assert.equal(ok.payload.code, 'HSK1-MV');
  assert.equal(ok.payload.pct, 88);

  const tampered = token.slice(0, -1) + (token.endsWith('0') ? '1' : '0');
  const bad = await parseAndVerifyToken(tampered, { subtle });
  assert.equal(bad.valid, false);
  assert.equal(bad.reason, 'checksum_mismatch');
});

test('S48: ECDSA P-256 signed voucher verifies with public key and rejects tampered payload', async () => {
  const kp = await subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['sign', 'verify']
  );
  const pubJwk = await subtle.exportKey('jwk', kp.publicKey);

  const voucher = await signVoucherPayload(
    { pid: 'NB-88AA-22', code: 'VD-TH', pct: 92, date: '2026-12-05' },
    kp.privateKey,
    subtle
  );

  const verified = await parseAndVerifyToken(voucher, { publicKeyJwk: pubJwk, subtle });
  assert.equal(verified.valid, true);
  assert.equal(verified.kind, 'ecdsa_voucher');
  assert.equal(verified.payload.code, 'VD-TH');
  assert.equal(verified.payload.pct, 92);

  const parts = voucher.split('.');
  const fakePayload = btoa(JSON.stringify({ pid: 'NB-HACK', code: 'VD-TH', pct: 100 }))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const forged = `${parts[0]}.${fakePayload}.${parts[2]}`;

  const rejected = await parseAndVerifyToken(forged, { publicKeyJwk: pubJwk, subtle });
  assert.equal(rejected.valid, false);
  assert.equal(rejected.reason, 'invalid_signature');
});

test('S48: rejects unsupported token prefix cleanly', async () => {
  const res = await parseAndVerifyToken('RANDOM-STRING-123', { subtle });
  assert.equal(res.valid, false);
  assert.equal(res.reason, 'unsupported_prefix');
});
