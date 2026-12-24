/** Our mails look like a letter: plain text on white, no card, no button. */
export const letter = {
  body: { margin: '0', padding: '24px 20px', maxWidth: '560px', backgroundColor: '#ffffff', fontFamily: 'Arial, Helvetica, sans-serif' },
  text: { margin: '0 0 18px', color: '#0E0D0C', fontSize: '16px', lineHeight: '1.55' },
  small: { margin: '0 0 18px', color: '#6D675F', fontSize: '14px', lineHeight: '1.5' },
  link: { color: '#B34408', textDecoration: 'underline' },
} as const
