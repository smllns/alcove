import { useState, type SubmitEvent } from 'react';
import { deleteAccount } from '@/entities/user/api';
import { useAuth } from '@/entities/user/useAuth';
import { useLeaveForHome } from '@/features/auth';
import { useForm } from '@/shared/lib/useForm';
import { Button } from '@/shared/ui/Button';
import { Collapse } from '@/shared/ui/Collapse';
import { FormError } from '@/shared/ui/FormError';
import { Rise } from '@/shared/ui/PageHeading';
import { PasswordField } from '@/shared/ui/PasswordField';
import { HeadlineRow } from './HeadlineRow';

// Set apart at the foot of the settings, in a thin red frame. Two steps:
// ask, then confirm with the password.
export function DeleteAccount({ delay }: { delay: number }) {
  const { forgetUser } = useAuth();
  const leaveForHome = useLeaveForHome();
  const [confirming, setConfirming] = useState(false);
  const form = useForm({ password: '' }, ({ password }) =>
    deleteAccount(password),
  );

  const onSubmit = async (e: SubmitEvent) => {
    e.preventDefault();
    if (!(await form.onSubmit())) return;
    await leaveForHome(forgetUser);
  };

  return (
    <Rise
      as='section'
      id='leaving'
      delay={delay}
      className='scroll-mt-28 rounded-[24px] border border-danger/35 px-5 py-5 sm:px-6'
    >
      <HeadlineRow
        title='Delete account'
        line='Your account and your whole library. This can’t be undone.'
        danger
        action={
          <Button
            variant='danger'
            aria-expanded={confirming}
            onClick={() => setConfirming(true)}
            disabled={confirming}
            className='shrink-0'
          >
            Delete
          </Button>
        }
      />

      <Collapse open={confirming}>
        <form
          onSubmit={onSubmit}
          noValidate
          className='flex flex-col gap-6 pt-6'
        >
          <p className='text-sm leading-6 text-ink-soft'>
            Everything in your library will be gone for good. Enter your
            password to confirm.
          </p>
          <PasswordField
            label='Password'
            autoComplete='current-password'
            {...form.field('password')}
          />
          <FormError message={form.formError} />
          <div className='flex flex-wrap items-center gap-3'>
            <Button
              type='submit'
              variant='danger'
              loading={form.status === 'saving'}
              disabled={!form.values.password}
            >
              Delete forever
            </Button>
            <Button
              variant='pill'
              onClick={() => {
                setConfirming(false);
                form.setValues({ password: '' });
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Collapse>
    </Rise>
  );
}
