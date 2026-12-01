// A link out of alcove opens in a tab of its own, alcove left as it was;
// but mail, which opens the mail app
export const away = (href: string) =>
  href.startsWith('mailto:')
    ? {}
    : { target: '_blank', rel: 'noopener noreferrer' };
