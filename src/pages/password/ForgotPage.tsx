import { useState } from 'react';
import { useLocation } from 'react-router';
import { forgotPassword } from '@/entities/user/api';
import { useForm } from '@/shared/lib/useForm';
import { usePageTitle } from '@/shared/lib/usePageTitle';
import { Button } from '@/shared/ui/Button';
import { FormError } from '@/shared/ui/FormError';
import { TextField } from '@/shared/ui/TextField';
import { PasswordFrame } from './PasswordFrame';

// A forgotten password: the email asked for (the one typed into logging
// in, already there), and a link to a new one sent to it; said the same
// whether there's an account for it or not
export function ForgotPage() {
  usePageTitle('Forgot your password');
  const typed = (useLocation().state as { email?: string } | null)?.email;
  const [sentTo, setSentTo] = useState<string | null>(null);
  const form = useForm({ email: typed ?? '' }, async ({ email }) => {
    await forgotPassword(email.trim());
    setSentTo(email.trim());
  });

  if (sentTo)
    return (
      <PasswordFrame
        eyebrow='Check your email'
        title='A link is on its way'
        lead={
          <>
            If there’s a library for {sentTo}, a link to set a new password is
            in its inbox now. It works for an hour.
          </>
        }
      >
        <Button variant='pill' onClick={() => setSentTo(null)}>
          Send it again
        </Button>
      </PasswordFrame>
    );
  return (
    <PasswordFrame
      eyebrow='Forgot your password'
      title='A new one, then'
      lead='Say the email you signed up with, and we’ll send a link to set a new password.'
    >
      <form onSubmit={form.onSubmit} noValidate className='flex flex-col'>
        <TextField
          label='Email'
          type='email'
          autoComplete='email'
          inputMode='email'
          required
          {...form.field('email')}
        />
        <FormError message={form.formError} className='mt-6' />
        <Button
          type='submit'
          arrow
          loading={form.status === 'saving'}
          className='mt-8 self-start'
        >
          Send the link
        </Button>
      </form>
    </PasswordFrame>
  );
}
