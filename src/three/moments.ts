/** Moments on the scroll timeline (0 to 100). Text and 3D both read these. */
export const MOMENTS = { hero: 0, place: 15, inside: 26, exam: 36, reading: 46, lenses: 64, frames: 82, visit: 100 } as const
export type SceneId = keyof typeof MOMENTS
export const LENGTH = 100
/** When each scene's words are on screen. */
export const WINDOWS: Record<SceneId, [number, number]> = {
  hero: [-1, 4.2], place: [11.8, 19.6], inside: [23.4, 29.8], exam: [33.4, 39.8], reading: [43.4, 49.4],
  lenses: [59, 70], frames: [77.5, 86.2], visit: [94, 101],
}
