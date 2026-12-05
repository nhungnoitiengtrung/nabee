// js/domain/voucher.js — S48: Boss Completion Receipt (NBC1) & ECDSA P-256 Voucher Verifier (NBV1)
import { toVnDateKey } from '../core/clock.js';

function toBase64Url(bytes) {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function encodeUtf8(str) {
  return new TextEncoder().encode(str);
}

function decodeUtf8(bytes) {
  return new TextDecoder().decode(bytes);
}

function fnv1aHex(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

export function createLocalCertificate({
  playerId = 'NB-GUEST',
  bossId = '',
  certificateCode = 'CERT',
  percent = 0,
  nowMs = Date.now()
} = {}) {
  const payload = {
    v: 1,
    pid: String(playerId),
    bid: String(bossId),
    code: String(certificateCode),
    pct: Math.round(Number(percent) || 0),
    date: toVnDateKey(nowMs)
  };
  const payloadB64 = toBase64Url(encodeUtf8(JSON.stringify(payload)));
  const check = fnv1aHex(`NBC1.${payloadB64}`);
  return `NBC1.${payloadB64}.${check}`;
}

export async function signVoucherPayload(payloadObj, privateCryptoKey, subtle = globalThis.crypto?.subtle) {
  if (!subtle) throw new Error('Web Crypto subtle API unavailable');
  const payloadB64 = toBase64Url(encodeUtf8(JSON.stringify(payloadObj)));
  const sigBuf = await subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    privateCryptoKey,
    encodeUtf8(payloadB64)
  );
  return `NBV1.${payloadB64}.${toBase64Url(new Uint8Array(sigBuf))}`;
}

export async function verifySignedVoucher(token, publicKeyJwk, subtle = globalThis.crypto?.subtle) {
  const clean = String(token || '').trim();
  const parts = clean.split('.');
  if (parts.length !== 3 || parts[0] !== 'NBV1') {
    return { valid: false, kind: 'ecdsa_voucher', reason: 'invalid_format' };
  }
  if (!publicKeyJwk || typeof publicKeyJwk !== 'object') {
    return { valid: false, kind: 'ecdsa_voucher', reason: 'missing_public_key' };
  }
  if (!subtle) {
    return { valid: false, kind: 'ecdsa_voucher', reason: 'crypto_unavailable' };
  }

  try {
    const [, payloadB64, sigB64] = parts;
    const pubKey = await subtle.importKey(
      'jwk',
      publicKeyJwk,
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['verify']
    );
    const ok = await subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' },
      pubKey,
      fromBase64Url(sigB64),
      encodeUtf8(payloadB64)
    );
    if (!ok) {
      return { valid: false, kind: 'ecdsa_voucher', reason: 'invalid_signature' };
    }
    const payload = JSON.parse(decodeUtf8(fromBase64Url(payloadB64)));
    return { valid: true, kind: 'ecdsa_voucher', payload };
  } catch {
    return { valid: false, kind: 'ecdsa_voucher', reason: 'corrupt_token' };
  }
}

export async function parseAndVerifyToken(token, { publicKeyJwk = null, subtle = globalThis.crypto?.subtle } = {}) {
  const clean = String(token || '').trim();
  if (clean.startsWith('NBV1.')) {
    return verifySignedVoucher(clean, publicKeyJwk, subtle);
  }
  if (clean.startsWith('NBC1.')) {
    const parts = clean.split('.');
    if (parts.length !== 3) {
      return { valid: false, kind: 'local_receipt', reason: 'invalid_format' };
    }
    const [, payloadB64, check] = parts;
    if (fnv1aHex(`NBC1.${payloadB64}`) !== check) {
      return { valid: false, kind: 'local_receipt', reason: 'checksum_mismatch' };
    }
    try {
      const payload = JSON.parse(decodeUtf8(fromBase64Url(payloadB64)));
      return { valid: true, kind: 'local_receipt', payload };
    } catch {
      return { valid: false, kind: 'local_receipt', reason: 'corrupt_payload' };
    }
  }
  return { valid: false, kind: 'unknown', reason: 'unsupported_prefix' };
}
