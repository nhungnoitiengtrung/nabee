// js/ui/auth-modal.js — Đăng nhập Google (Supabase) / Hồ sơ học viên + Cổng tân thủ Mặc Viên
import { checkAccessGate, getStarterProgress, isPlayerSignedIn } from '../domain/auth-gate.js';

export function mountAuthModal({ game, auth, sync, storage, os = 'other', onSynced }) {
  const $ = (id) => document.getElementById(id);
  const el = {
    btnOpen: $('btnAccount'),
    modal: $('authModal'),
    gateNote: $('authGateNote'),
    status: $('authStatus'),
    iosNote: $('authIosNote'),
    localForm: $('localAuthForm'),
    localName: $('localAuthName'),
    localEmail: $('localAuthEmail'),
    btnLocalSubmit: $('btnLocalSignIn'),
    btnGoogle: $('btnGoogleSignIn'),
    btnSyncNow: $('btnSyncNow'),
    btnSignOut: $('btnSignOut'),
    btnDelete: $('btnDeleteCloud'),
    btnClose: $('btnCloseAuth'),
    guideBar: $('starterGuideBar')
  };

  if (!el.btnOpen || !el.modal) {
    return { open: () => {}, guard: () => true, renderTutorialBar: () => {}, refresh: async () => {} };
  }

  let confirmDeleteArmed = false;
  let currentCloudSession = null;

  function renderTutorialBar() {
    if (!el.guideBar) return;
    const prog = getStarterProgress(game.state, currentCloudSession);
    if (prog.allDone) {
      el.guideBar.classList.add('hidden');
      return;
    }
    el.guideBar.classList.remove('hidden');
    const pills = prog.steps
      .map((s) => `<span class="guide-step ${s.done ? 'done' : ''}">${s.done ? '✓' : '○'} ${s.label}</span>`)
      .join('');
    const actionBtn = !prog.signedIn && prog.tutorialDone
      ? '<button type="button" id="btnGuideSignIn" class="guide-cta">🔐 Đăng nhập ngay</button>'
      : '';
    el.guideBar.innerHTML = `<div class="guide-steps">${pills}</div><div class="guide-row"><span>🧭 ${prog.nextHint}</span>${actionBtn}</div>`;
    el.guideBar.querySelector('#btnGuideSignIn')?.addEventListener('click', () => {
      open('✨ Hoàn thành hướng dẫn tân thủ Mặc Viên! Đăng nhập để lên Vân Đỉnh và lưu tiến độ.');
    });
  }

  async function refresh() {
    confirmDeleteArmed = false;
    el.btnDelete.textContent = '🗑️ Xóa dữ liệu đám mây';
    const cloudEnabled = auth.isEnabled();
    currentCloudSession = cloudEnabled ? await auth.getSession() : null;
    const localAcc = game.state.account;
    const signedIn = isPlayerSignedIn(game.state, currentCloudSession);

    if (cloudEnabled && currentCloudSession) {
      el.btnOpen.textContent = '☁️ Đã lưu mây';
      el.status.textContent = `Đã đăng nhập Google: ${currentCloudSession.email || currentCloudSession.userId}`;
      el.localForm?.classList.add('hidden');
      el.btnGoogle.classList.add('hidden');
      el.btnSyncNow.classList.remove('hidden');
      el.btnSignOut.classList.remove('hidden');
      el.btnDelete.classList.remove('hidden');
      el.iosNote.classList.add('hidden');
    } else if (cloudEnabled) {
      el.btnOpen.textContent = '🔐 Đăng nhập';
      el.status.textContent = 'Đăng nhập bằng Google (Gmail) để mở khóa Vân Đỉnh, Đấu Boss và đồng bộ tiến độ giữa điện thoại & máy tính.';
      el.localForm?.classList.add('hidden');
      el.btnGoogle.classList.remove('hidden');
      el.btnSyncNow.classList.add('hidden');
      el.btnSignOut.classList.add('hidden');
      el.btnDelete.classList.add('hidden');
      el.iosNote.classList.toggle('hidden', os !== 'ios');
    } else if (signedIn && localAcc) {
      el.btnOpen.textContent = `👤 ${localAcc.name || 'Học viên'}`;
      el.status.textContent = `Đã đăng nhập hồ sơ học viên: ${localAcc.name} (${localAcc.email}). Đã mở khóa Vân Đỉnh & Đấu Boss!`;
      el.localForm?.classList.add('hidden');
      el.btnGoogle.classList.add('hidden');
      el.btnSyncNow.classList.add('hidden');
      el.btnSignOut.classList.remove('hidden');
      el.btnDelete.classList.add('hidden');
      el.iosNote.classList.add('hidden');
    } else {
      el.btnOpen.textContent = '🔐 Đăng nhập';
      el.status.textContent = 'Nhập tên và email học viên để mở khóa Vân Đỉnh, Đấu Boss và lưu tiến độ (sẽ tự bật đăng nhập Google khi nối Supabase).';
      el.localForm?.classList.remove('hidden');
      el.btnGoogle.classList.add('hidden');
      el.btnSyncNow.classList.add('hidden');
      el.btnSignOut.classList.add('hidden');
      el.btnDelete.classList.add('hidden');
      el.iosNote.classList.add('hidden');
    }
    renderTutorialBar();
  }

  function open(reasonText = '') {
    if (el.gateNote) {
      el.gateNote.textContent = reasonText || '';
      el.gateNote.classList.toggle('hidden', !reasonText);
    }
    el.modal.classList.remove('hidden');
    refresh();
  }

  function guard(action, opts = {}) {
    const res = checkAccessGate(action, game.state, { ...opts, cloudSession: currentCloudSession });
    if (!res.allowed) {
      open(res.reason);
      return false;
    }
    return true;
  }

  el.btnOpen.addEventListener('click', () => open(''));
  el.btnClose.addEventListener('click', () => el.modal.classList.add('hidden'));

  el.localForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = (el.localName?.value || '').trim();
    const email = (el.localEmail?.value || '').trim().toLowerCase();
    if (name.length < 2 || !email.includes('@') || !email.includes('.')) {
      el.status.textContent = '✗ Vui lòng nhập tên (từ 2 ký tự) và email hợp lệ.';
      return;
    }
    game.state.account = { name, email, provider: 'local', signedInAt: Date.now() };
    storage?.save(game.state);
    if (el.gateNote) el.gateNote.classList.add('hidden');
    el.modal.classList.add('hidden');
    refresh();
    onSynced?.();
  });

  el.btnGoogle.addEventListener('click', async () => {
    el.status.textContent = 'Đang chuyển tới trang đăng nhập Google...';
    const res = await auth.signInWithGoogle();
    if (!res.ok) el.status.textContent = `✗ ${res.error}`;
  });

  el.btnSyncNow.addEventListener('click', async () => {
    el.status.textContent = 'Đang hợp nhất và đồng bộ dữ liệu...';
    const res = await sync.pullAndMerge(game);
    if (res.ok) {
      el.status.textContent = '✓ Đã đồng bộ xong giữa máy này và đám mây!';
      onSynced?.();
    } else {
      el.status.textContent = `✗ Lỗi đồng bộ: ${res.error || 'không rõ'}`;
    }
  });

  el.btnSignOut.addEventListener('click', async () => {
    if (auth.isEnabled()) await auth.signOut();
    if (game.state.account) {
      delete game.state.account;
      storage?.save(game.state);
    }
    await refresh();
    onSynced?.();
  });

  el.btnDelete.addEventListener('click', async () => {
    if (!confirmDeleteArmed) {
      confirmDeleteArmed = true;
      el.btnDelete.textContent = '⚠️ Bấm lần nữa để xác nhận XÓA';
      el.status.textContent = 'Thao tác này sẽ xóa toàn bộ tiến độ trên máy chủ Supabase (không ảnh hưởng bản sao lưu trên máy).';
      return;
    }
    const res = await auth.deleteMyCloudData();
    el.status.textContent = res.ok ? '✓ Đã xóa dữ liệu đám mây và đăng xuất.' : `✗ ${res.error}`;
    await refresh();
  });

  auth.onAuthChange(async (session) => {
    currentCloudSession = session;
    if (session) {
      await sync.pullAndMerge(game);
      onSynced?.();
    }
    refresh();
  });

  refresh();
  return { open, guard, renderTutorialBar, refresh };
}
