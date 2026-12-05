// js/services/auth.js — S24: Supabase Google OAuth Service (Graceful Offline Fallback)

export function resolveRedirectUrl(locationObj = globalThis.location) {
  if (!locationObj || !locationObj.origin) return '';
  const path = (locationObj.pathname || '/').replace(/index\.html$/i, '');
  const normalized = path.endsWith('/') ? path : `${path}/`;
  return `${locationObj.origin}${normalized}`;
}

export function createAuthService({ client = null, locationObj = globalThis.location } = {}) {
  function isEnabled() {
    return Boolean(client && client.auth);
  }

  async function getSession() {
    if (!isEnabled()) return null;
    try {
      const { data, error } = await client.auth.getSession();
      if (error || !data?.session?.user) return null;
      const user = data.session.user;
      return {
        userId: user.id,
        email: user.email || '',
        isAnonymous: Boolean(user.is_anonymous)
      };
    } catch {
      return null;
    }
  }

  async function signInWithGoogle() {
    if (!isEnabled()) {
      return { ok: false, error: 'Chưa cấu hình Supabase trong config.json' };
    }
    const redirectTo = resolveRedirectUrl(locationObj);
    const { error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo }
    });
    if (error) return { ok: false, error: error.message || 'Lỗi đăng nhập Google' };
    return { ok: true, redirectTo };
  }

  async function signOut() {
    if (!isEnabled()) return { ok: true };
    const { error } = await client.auth.signOut();
    return error ? { ok: false, error: error.message } : { ok: true };
  }

  async function deleteMyCloudData() {
    if (!isEnabled()) return { ok: false, error: 'Chưa kết nối đám mây' };
    const { error } = await client.rpc('delete_my_nabee_data');
    if (error) return { ok: false, error: error.message || 'Không thể xóa dữ liệu đám mây' };
    await signOut();
    return { ok: true };
  }

  function onAuthChange(callback) {
    if (!isEnabled() || typeof client.auth.onAuthStateChange !== 'function') {
      return () => {};
    }
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      callback(
        user
          ? { userId: user.id, email: user.email || '', isAnonymous: Boolean(user.is_anonymous) }
          : null
      );
    });
    return () => data?.subscription?.unsubscribe?.();
  }

  return {
    isEnabled,
    getSession,
    signInWithGoogle,
    signOut,
    deleteMyCloudData,
    onAuthChange
  };
}
