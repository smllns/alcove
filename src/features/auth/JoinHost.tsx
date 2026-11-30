import { useState, type ReactNode } from 'react';
import { paths } from '@/shared/config/paths';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { Modal } from '@/shared/ui/Modal';
import { dialogClass } from '@/shared/ui/surfaces';
import { JoinContext } from './joinContext';
import { useComeBack } from './useComeBack';

// The ask to join, for a guest who meant to do something only a reader
// can (useMembersOnly): what for, what alcove is, and the way in, signing
// up or in, back to this very page once they have
export function JoinHost({ children }: { children: ReactNode }) {
  const [what, setWhat] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const back = useComeBack();
  const ask = (next: string) => {
    setWhat(next);
    setOpen(true);
  };

  return (
    <JoinContext value={ask}>
      {children}
      <Modal open={open} onClose={() => setOpen(false)} className={dialogClass}>
        <div className='flex flex-col gap-4 p-6 sm:p-8'>
          <h2 className='font-serif text-2xl leading-tight tracking-[-0.01em]'>
            Join alcove to {what}
          </h2>
          <p className='text-sm leading-6 text-ink-soft'>
            Every book you own, where it lives at home, what you thought of it,
            and the readers you follow. It’s free.
          </p>
          <div className='mt-2 flex flex-wrap items-center gap-3'>
            <ButtonLink to={paths.register} state={back}>
              Sign up
            </ButtonLink>
            <ButtonLink to={paths.login} state={back} variant='pill'>
              Log in
            </ButtonLink>
          </div>
        </div>
      </Modal>
    </JoinContext>
  );
}
