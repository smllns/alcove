import { describe, expect, it } from 'vitest';
import { api, signUp } from './api.js';

// The link in the latest mail to `to`, and its token
async function linkTo(to: string) {
  const { outbox } = await import('../src/mail/send.js');
  const mail = outbox.findLast((each) => each.to === to)!;
  const link = /https:\/\/alcove\.test\/reset\?token=([\w-]+)/.exec(mail.text)!;
  return link[1];
}

describe('a forgotten password', () => {
  it('is set anew from a link mailed, good once, signing every other device out', async () => {
    const anna = await signUp();
    const asked = await api('/auth/forgot', {
      method: 'POST',
      body: { email: anna.email },
    });
    expect(asked.status).toBe(204);
    const token = await linkTo(anna.email);
    const reset = await api('/auth/reset', {
      method: 'POST',
      body: { token, password: 'a-new-pass-2' },
    });
    expect(reset.status).toBe(200);
    expect(reset.cookie).toBeTruthy();
    // The old session's gone, the new password works, the link's spent
    expect((await api('/auth/me', { cookie: anna.cookie })).status).toBe(401);
    const login = await api('/auth/login', {
      method: 'POST',
      body: { email: anna.email, password: 'a-new-pass-2' },
    });
    expect(login.status).toBe(200);
    const again = await api('/auth/reset', {
      method: 'POST',
      body: { token, password: 'another-pass-3' },
    });
    expect(again.status).toBe(400);
  });

  it('says the same whether there’s an account or not', async () => {
    const { outbox } = await import('../src/mail/send.js');
    const before = outbox.length;
    const asked = await api('/auth/forgot', {
      method: 'POST',
      body: { email: 'nobody@example.com' },
    });
    expect(asked.status).toBe(204);
    expect(outbox.length).toBe(before);
  });
});
