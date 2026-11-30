import { useSearchParams } from 'react-router';
import { resetPassword } from '@/entities/user/api';
import { useAuth } from '@/features/auth';
import { paths } from '@/shared/config/paths';
import { useForm } from '@/shared/lib/useForm';
import { usePageTitle } from '@/shared/lib/usePageTitle';
import { useTransitionNavigate } from '@/shared/lib/useTransitionNavigate';
import { Button } from '@/shared/ui/Button';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { FormError } from '@/shared/ui/FormError';
import { PasswordField } from '@/shared/ui/PasswordField';
import { PasswordFrame } from './PasswordFrame';

// A new password, from the link mailed (its token in the address): set,
// and signed in with it, on to the library. With no token, the way to ask
// for one; a link spent or out of its hour says so, with the same way.
export function ResetPage() {
  usePageTitle('A new password');
  const token = useSearchParams()[0].get('token') ?? '';
  const { replaceUser } = useAuth();
  const navigate = useTransitionNavigate();
  const form = useForm({ password: '' }, async ({ password }) => {
    replaceUser(await resetPassword(token, password));
    navigate(paths.library, 'forward', { replace: true });
  });
  const askAgain = (
    <ButtonLink to={paths.forgot} variant='pill'>
      Ask for a new link
    </ButtonLink>
  );

  if (!token)
    return (
      <PasswordFrame
        eyebrow='A new password'
        title='This link isn’t whole'
        lead='Open the link from the email again, or ask for a new one.'
      >
        {askAgain}
      </PasswordFrame>
    );
  return (
    <PasswordFrame
      eyebrow='A new password'
      title='Set a new password'
      lead='Your library will open with it, and every other device will need it too.'
    >
      <form onSubmit={form.onSubmit} noValidate className='flex flex-col'>
        <PasswordField
          label='New password'
          autoComplete='new-password'
          hint='At least 8 characters.'
          required
          {...form.field('password')}
        />
        {form.formError && (
          <div className='mt-6 flex flex-col items-start gap-4'>
            <FormError message={form.formError} />
            {askAgain}
          </div>
        )}
        <Button
          type='submit'
          arrow
          loading={form.status === 'saving'}
          className='mt-8 self-start'
        >
          Save and open my library
        </Button>
      </form>
    </PasswordFrame>
  );
}
