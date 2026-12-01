import { Link, useLocation, useMatch } from 'react-router';
import { AuthColumn } from '@/shared/ui/AuthColumn';
import { buttonClass, textLinkClass } from '@/shared/ui/buttonStyles';
import { Rise } from '@/shared/ui/PageHeading';
import { ThemeToggle } from '@/shared/theme';
import { SiteHeader } from '@/shared/ui/SiteHeader';
import { Typewriter } from '@/shared/ui/Typewriter';
import { authCopy, type AuthMode } from './authCopy';
import { AuthForm } from './AuthForm';
import { CoverFan } from './CoverFan';
import { paths } from '@/shared/config/paths';
import { cn } from '@/shared/lib/cn';
import { usePageTitle } from '@/shared/lib/usePageTitle';

// Log in and sign up are one screen that changes in place: the covers
// reshuffle, the words retype themselves, and the form grows or loses a field.
// Lines retype top to bottom, this far apart:
const STAGGER = 90;
export function AuthPage() {
  const mode: AuthMode = useMatch(paths.register) ? 'register' : 'login';
  const copy = authCopy[mode];
  // Where they were headed, kept as they switch between the two
  const { state } = useLocation();
  usePageTitle(mode === 'register' ? 'Sign up' : 'Log in');

  return (
    <main className='bg-paper flex min-h-screen flex-col overflow-x-clip text-ink'>
      <SiteHeader>
        <ThemeToggle />
        <Link to={copy.switchTo} state={state} className={buttonClass('pill')}>
          <Typewriter text={copy.headerSwitch} />
        </Link>
      </SiteHeader>

      <div className='mx-auto grid w-full max-w-6xl flex-1 items-start gap-8 px-6 pb-8 pt-3 sm:pb-12 sm:px-10 sm:pt-6 lg:items-center lg:grid-cols-[1fr_minmax(0,420px)] lg:gap-24 lg:px-16'>
        {/* Only on wide screens, beside the form */}
        <div className='hidden animate-rise justify-center lg:flex'>
          <CoverFan mode={mode} />
        </div>

        <AuthColumn
          back={paths.home}
          className='lg:mx-0'
          eyebrow={<Typewriter text={copy.eyebrow} />}
          title={
            <>
              {/* The break is fixed so the title keeps two lines while the verb retypes */}
              <Typewriter text={copy.titleVerb} delay={STAGGER} pace={3.2} />
              {' your'}
              <br />
              library
            </>
          }
          lead={<Typewriter text={copy.lead} delay={STAGGER * 2} />}
          after={
            <Rise
              as='p'
              delay={400}
              className='mt-7 text-sm text-muted sm:mt-8'
            >
              <Typewriter text={copy.switchPrompt} delay={STAGGER * 4} />{' '}
              <Link
                to={copy.switchTo}
                state={state}
                className={cn('text-ink', textLinkClass)}
              >
                <Typewriter text={copy.switchLink} delay={STAGGER * 4} />
              </Link>
            </Rise>
          }
        >
          <AuthForm mode={mode} typeDelay={STAGGER * 3} />
        </AuthColumn>
      </div>
    </main>
  );
}
