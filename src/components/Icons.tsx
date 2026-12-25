const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const

export const Phone = () => (
  <svg {...base}><path d="M5 3.5h3.2l1.6 4.2-2 1.6a12 12 0 0 0 6.9 6.9l1.6-2 4.2 1.6V19a1.8 1.8 0 0 1-1.9 1.8A16.6 16.6 0 0 1 3.2 5.4 1.8 1.8 0 0 1 5 3.5Z" /></svg>
)
export const WhatsApp = () => (
  <svg {...base}><path d="M3.6 20.4 5 16.1a8.4 8.4 0 1 1 3.1 3Z" /><path d="M9 8.4c-.3 3.4 3.2 6.900 6.600 6.600l.6-1.700-2-1.100-1 1a5.600 5.600 0 0 1-2.400-2.400l1-1-1.100-2Z" /></svg>
)
export const Pin = () => (
  <svg {...base}><path d="M12 21s7-6.200 7-11.500a7 7 0 1 0-14 0C5 14.800 12 21 12 21Z" /><circle cx="12" cy="9.500" r="2.500" /></svg>
)
export const Menu = ({ open }: { open: boolean }) => (
  <svg {...base}>{open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 8h16M4 16h16" />}</svg>
)
export const Tick = () => (<svg {...base}><path d="m5 12.500 4.500 4.500L19 7.500" /></svg>)
export const Plus = () => (<svg {...base}><path d="M12 5v14M5 12h14" /></svg>)
