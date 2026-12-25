/**
 * Every fact about the shop lives here.
 * Source: the shop's old website (opticaljems.com) and the 2023 JemsOptical app.
 * `check` marks facts that may be out of date and must be confirmed before publishing.
 */
export const shop = {
  name: 'Jems Optical',
  kind: 'Eye care and contact lens clinic',
  /** From the old website and the shop's sign board. Confirmed 25 December 2026. */
  phones: [
    { label: '85908 78573', tel: '+918590878573' },
    { label: '95440 45525', tel: '+919544045525' },
  ],
  whatsapp: '918590878573',
  email: 'opticaljems@gmail.com',
  address: {
    building: 'KVR Complex, Mankara PO',
    town: 'Palakkad 678613',
    road: 'Palakkad - Ponnani Road',
    landmark: 'near AH Palace Auditorium',
  },
  map: {
    open: 'https://www.google.com/maps/place/JEMS+OPTICAL/@10.786369,76.495482,17z/data=!4m5!3m4!1s0x0:0xb51411317b3bacd4!8m2!3d10.7863687!4d76.495482?hl=en',
    directions: 'https://www.google.com/maps/dir/?api=1&destination=10.7863687,76.495482',
    embed:
      'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d15677.275464247568!2d76.495482!3d10.786871927763944!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0xb51411317b3bacd4!2sJEMS%20OPTICAL!5e0!3m2!1sen!2sin!4v1628078024926!5m2!1sen!2sin',
  },
  /** Opening hours on the old website, the same as the eye test hours in the 2023 app. Confirmed 25 December 2026. Index 0 is Sunday, 24 hour clock, India time. */
  testHours: [
    { open: 9, close: 13 },
    ...Array.from({ length: 6 }, () => ({ open: 9, close: 19 })),
  ],
  testHoursText: [
    { days: 'Monday to Saturday', time: '9 am to 7 pm' },
    { days: 'Sunday', time: '9 am to 1 pm' },
  ],
  /** Named on the shop front and in the app notice. Confirmed 25 December 2026. */
  optometrist: { name: 'M. Jayesh', degree: 'BSc Optometry' },
  /** A film about the shop on its own YouTube channel. */
  video: 'iGYBCss4oL0',
  social: [
    { label: 'Facebook', href: 'https://www.facebook.com/opticaljems/' },
    { label: 'Instagram', href: 'https://www.instagram.com/opticaljems/' },
    { label: 'YouTube', href: 'https://www.youtube.com/channel/UCx_eCOtXjqS2p0qyqxrh9bw' },
  ],
} as const

export const whatsappLink = (message: string) =>
  `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(message)}`

/** Day of the week in India, 0 is Sunday. */
export const indiaDay = (now = new Date()) => new Date(now.getTime() + (now.getTimezoneOffset() + 330) * 60_000).getDay()

/** Says whether eye testing is open at this moment in India. */
export function testStatus(now = new Date()): { open: boolean; text: string } {
  const india = new Date(now.getTime() + (now.getTimezoneOffset() + 330) * 60_000)
  const day = india.getDay()
  const hour = india.getHours() + india.getMinutes() / 60
  const today = shop.testHours[day]
  const clock = (h: number) => `${h > 12 ? h - 12 : h} ${h >= 12 ? 'pm' : 'am'}`
  if (hour >= today.open && hour < today.close) return { open: true, text: `Eye tests today until ${clock(today.close)}` }
  if (hour < today.open) return { open: false, text: `Eye tests start at ${clock(today.open)} today` }
  return { open: false, text: `Eye tests start again at ${clock(shop.testHours[(day + 1) % 7].open)} tomorrow` }
}
