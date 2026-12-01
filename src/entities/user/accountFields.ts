// How a username is asked for, wherever it is (signing up, settings): as
// typed, no capitals or corrections forced on it, an @ to start from
export const usernameField = {
  label: 'Username',
  autoComplete: 'username',
  autoCapitalize: 'none',
  spellCheck: false,
  placeholder: '@',
  hint: 'How other readers find you. Letters, numbers and _.',
} as const;

// How an email is asked for (signing up or in, a forgotten password,
// settings): one always needed, the keyboard made for it
export const emailField = {
  label: 'Email',
  type: 'email',
  autoComplete: 'email',
  inputMode: 'email',
  required: true,
} as const;

// How a new password is asked for (a forgotten one, settings), and what
// it must be
export const newPasswordField = {
  label: 'New password',
  autoComplete: 'new-password',
  hint: 'At least 8 characters.',
} as const;
