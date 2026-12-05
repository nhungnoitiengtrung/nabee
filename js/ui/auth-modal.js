// js/ui/auth-modal.js — S28: Google Account, Cloud Sync & Data Deletion Modal UI

export function mountAuthModal({ game, auth, sync, os = 'other', onSynced }) {
  const $ = (id) => document.getElementById(id);
  const el = {
    btnOpen: $('btnAccount'),
    modal: $('authModal'),
    status: $('authStatus'),
    iosNote: $('authIosNote'),
    btnGoogle: $('btnGoogleSignIn'),
    btnSyncNow: $('btnSyncNow'),
    btnSignOut: $('btnSignOut'),
    btnDelete: $('btnDeleteCloud'),
    btnClose: $('btnCloseAuth')
  };

  if (!el.btnOpen || !el.modal) return;
  let confirmDeleteArmed = false;

  async function refresh() {
    confirmDeleteArmed = false;
    el.btnDelete.textContent = '🗑️ Xóa dữ liệu đám mây';

    if (!auth.isEnabled()) {
      el.status.textContent =
        'Đang chạy chế độ Ngoại tuyến (chưa điền khóa Supabase trong content/core/config.json). Dữ liệu vẫn lưu an toàn trên máy & qua nút Sao lưu.';
      el.btnGoogle.classList.add('hidden');
      el.btnSyncNow.classList.add('hidden');
      el.btnSignOut.classList.add('hidden');
      el.btnDelete.classList.add('hidden');
      el.iosNote.classList.add('hidden');
      return;
    }

    const session = await auth.getSession();
    if (session) {
      el.btnOpen.textContent = '☁️ Đã lưu mây';
      el.status.textContent = `Đã đăng nhập: ${session.email || session.userId}`;
      el.btnGoogle.classList.add('hidden');
      el.btnSyncNow.classList.remove('hidden');
      el.btnSignOut.classList.remove('hidden');
      el.btnDelete.classList.remove('hidden');
      el.iosNote.classList.add('hidden');
    } else {
      el.btnOpen.textContent = '☁️ Tài khoản';
      el.status.textContent = 'Chưa đăng nhập. Đăng nhập Google để đồng bộ tiến độ giữa điện thoại và máy tính.';
      el.btnGoogle.classList.remove('hidden');
      el.btnSyncNow.classList.add('hidden');
      el.btnSignOut.classList.add('hidden');
      el.btnDelete.classList.add('hidden');
      el.iosNote.classList.toggle('hidden', os !== 'ios');
    }
  }

  el.btnOpen.addEventListener('click', () => {
    el.modal.classList.remove('hidden');
    refresh();
  });

  el.btnClose.addEventListener('click', () => el.modal.classList.add('hidden'));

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
      if (onSynced) onSynced();
    } else {
      el.status.textContent = `✗ Lỗi đồng bộ: ${res.error || 'không rõ'}`;
    }
  });

  el.btnSignOut.addEventListener('click', async () => {
    await auth.signOut();
    await refresh();
  });

  el.btnDelete.addEventListener('click', async () => {
    if (!confirmDeleteArmed) {
      confirmDeleteArmed = true;
      el.btnDelete.textContent = '⚠️ Bấm lần nữa để xác nhận XÓA';
      el.status.textContent = 'Thao tác này sẽ xóa toàn bộ tiến độ trên máy chủ Supabase (không ảnh hưởng bản sao lưu trên máy).';
      return;
    }
    const res = await auth.deleteMyCloudData();
    el.status.textContent = res.ok
      ? '✓ Đã xóa dữ liệu đám mây và đăng xuất.'
      : `✗ ${res.error}`;
    await refresh();
  });

  auth.onAuthChange(async (session) => {
    if (session) {
      await sync.pullAndMerge(game);
      if (onSynced) onSynced();
    }
    refresh();
  });

  refresh();
}
