import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveRedirectUrl, createAuthService } from '../js/services/auth.js';

test('S24: resolveRedirectUrl normalizes GitHub Pages subpath cleanly', () => {
  assert.equal(
    resolveRedirectUrl({ origin: 'https://nhungnoitiengtrung.github.io', pathname: '/nabee/index.html' }),
    'https://nhungnoitiengtrung.github.io/nabee/'
  );
  assert.equal(
    resolveRedirectUrl({ origin: 'https://nhungnoitiengtrung.github.io', pathname: '/nabee' }),
    'https://nhungnoitiengtrung.github.io/nabee/'
  );
});

test('S24: runs cleanly in Offline mode when Supabase client is null', async () => {
  const auth = createAuthService({ client: null });
  assert.equal(auth.isEnabled(), false);
  assert.equal(await auth.getSession(), null);
  const res = await auth.signInWithGoogle();
  assert.equal(res.ok, false);
});

test('S24: signInWithGoogle passes exact redirectTo and deleteMyCloudData calls RPC + signOut', async () => {
  const calls = [];
  const mockClient = {
    auth: {
      getSession: async () => ({
        data: { session: { user: { id: 'u-123', email: 'nhung@example.com', is_anonymous: false } } },
        error: null
      }),
      signInWithOAuth: async (args) => { calls.push(['oauth', args]); return { error: null }; },
      signOut: async () => { calls.push(['signOut']); return { error: null }; },
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } })
    },
    rpc: async (name) => { calls.push(['rpc', name]); return { error: null }; }
  };

  const auth = createAuthService({
    client: mockClient,
    locationObj: { origin: 'https://nhungnoitiengtrung.github.io', pathname: '/nabee/' }
  });

  const session = await auth.getSession();
  assert.equal(session.userId, 'u-123');
  assert.equal(session.isAnonymous, false);

  const loginRes = await auth.signInWithGoogle();
  assert.equal(loginRes.ok, true);
  assert.equal(calls[0][1].options.redirectTo, 'https://nhungnoitiengtrung.github.io/nabee/');

  const delRes = await auth.deleteMyCloudData();
  assert.equal(delRes.ok, true);
  assert.deepEqual(calls.slice(1), [['rpc', 'delete_my_nabee_data'], ['signOut']]);
});
