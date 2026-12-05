// js/services/storage.js — S19: Resilient Local Storage + Checksummed Backup String
import { createInitialSave, migrateSave } from '../domain/migrate.js';

export const DEFAULT_STORAGE_KEY = 'nabee_save_v1';

export function computeChecksum(str) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function utf8ToBase64(str) {
  if (typeof globalThis.Buffer === 'function') {
    return globalThis.Buffer.from(str, 'utf8').toString('base64');
  }
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

function base64ToUtf8(b64) {
  if (typeof globalThis.Buffer === 'function') {
    return globalThis.Buffer.from(b64, 'base64').toString('utf8');
  }
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeBackupString(saveObj) {
  const json = JSON.stringify(saveObj);
  const b64 = utf8ToBase64(json);
  return `NABEE1.${computeChecksum(b64)}.${b64}`;
}

export function decodeBackupString(backupStr, nowMs = Date.now()) {
  if (typeof backupStr !== 'string') {
    throw new TypeError('Chuỗi sao lưu không hợp lệ');
  }
  const parts = backupStr.trim().split('.');
  if (parts.length !== 3 || parts[0] !== 'NABEE1') {
    throw new Error('Định dạng chuỗi sao lưu không đúng (phải bắt đầu bằng NABEE1.)');
  }
  const [, expectedSum, b64] = parts;
  if (computeChecksum(b64) !== expectedSum) {
    throw new Error('Chuỗi sao lưu bị thiếu hoặc sai ký tự (checksum không khớp)');
  }
  const parsed = JSON.parse(base64ToUtf8(b64));
  return migrateSave(parsed, nowMs);
}

export function createStorageService({
  backend = globalThis.localStorage,
  key = DEFAULT_STORAGE_KEY,
  now = () => Date.now()
} = {}) {
  function load() {
    try {
      const raw = backend?.getItem?.(key);
      if (!raw) return createInitialSave(undefined, now());
      return migrateSave(JSON.parse(raw), now());
    } catch {
      return createInitialSave(undefined, now());
    }
  }

  function save(stateObj) {
    try {
      const payload = { ...stateObj, updatedAt: now() };
      backend?.setItem?.(key, JSON.stringify(payload));
      return true;
    } catch {
      return false;
    }
  }

  function createAutoSavePlugin() {
    return {
      name: 'service:storage-autosave',
      install(game) {
        const persist = () => save(game.state);
        game.bus.on('srs:updated', persist);
        game.bus.on('digestion:updated', persist);
        game.bus.on('rewards:granted', persist);
        game.bus.on('prefs:updated', persist);
      }
    };
  }

  return { load, save, createAutoSavePlugin };
}
