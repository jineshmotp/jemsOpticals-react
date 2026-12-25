import { asset } from '../lib/asset'
/** Frame styles shown on the shop's old website. Photos are examples of a style, not a stock list. */
export type Shape = 'round' | 'rectangle' | 'square' | 'cat-eye' | 'oval' | 'half-rim' | 'aviator'
export type Wearer = 'men' | 'women' | 'kids'
export type Face = 'round' | 'oval' | 'square' | 'heart'

export interface FrameStyle {
  id: string
  name: string
  image: string
  shape: Shape
  wearers: Wearer[]
  sun?: boolean
  note: string
}

const pic = (n: string) => asset(`images/frames/${n}.webp`)

export const frames: FrameStyle[] = [
  { id: 'rectangle', name: 'Rectangle frame', image: pic('rectangle'), shape: 'rectangle', wearers: ['men', 'women'], note: 'Straight edges, light on the face.' },
  { id: 'circle', name: 'Circle frame', image: pic('circle'), shape: 'round', wearers: ['men', 'women'], note: 'Thin metal rim with nose pads.' },
  { id: 'cat-eye', name: 'Cat-eye frame', image: pic('cat-eye'), shape: 'cat-eye', wearers: ['women'], note: 'Upswept corners in glossy black.' },
  { id: 'thick', name: 'Thick frame', image: pic('thick'), shape: 'square', wearers: ['men', 'women'], note: 'A bold rim that suits stronger lenses.' },
  { id: 'oval', name: 'Oval frame', image: pic('oval'), shape: 'oval', wearers: ['men', 'women'], note: 'Soft corners in a mottled finish.' },
  { id: 'stylish', name: 'Wide square frame', image: pic('stylish'), shape: 'square', wearers: ['men', 'women'], note: 'Large lenses with thin metal arms.' },
  { id: 'rimless', name: 'Rimless frame', image: pic('rimless'), shape: 'rectangle', wearers: ['men', 'women'], note: 'No rim at all, so very little shows.' },
  { id: 'transparent', name: 'Transparent frame', image: pic('transparent'), shape: 'square', wearers: ['men', 'women'], note: 'See-through pink with gold arms.' },
  { id: 'half', name: 'Half frame', image: pic('half'), shape: 'half-rim', wearers: ['men'], note: 'Rim on top, open below.' },
  { id: 'pink', name: 'Pink frame', image: pic('pink'), shape: 'cat-eye', wearers: ['women'], note: 'A gentle cat-eye in pale pink.' },
  { id: 'clip-on', name: 'Clip-on frame', image: pic('clip-on'), shape: 'square', wearers: ['men', 'women'], sun: true, note: 'Everyday glasses with a sun lens that clips on.' },
  { id: 'flexible', name: 'Flexible frame', image: pic('flexible'), shape: 'rectangle', wearers: ['kids'], note: 'Bends without breaking.' },
  { id: 'removable', name: 'Removable frame', image: pic('removable'), shape: 'oval', wearers: ['kids'], note: 'Soft arm parts that come off.' },
  { id: 'sun-1', name: 'Round double-bridge', image: pic('sun-1'), shape: 'round', wearers: ['men', 'women'], sun: true, note: 'Brown lenses and a gold rim.' },
  { id: 'sun-2', name: 'Grey aviator', image: pic('sun-2'), shape: 'aviator', wearers: ['men', 'women'], sun: true, note: 'Grey lenses, thin metal rim.' },
  { id: 'sun-3', name: 'Square aviator', image: pic('sun-3'), shape: 'square', wearers: ['men', 'women'], sun: true, note: 'Blue lenses, black rim.' },
  { id: 'sun-4', name: 'Rimless mirror', image: pic('sun-4'), shape: 'square', wearers: ['men', 'women'], sun: true, note: 'Violet mirror lenses.' },
  { id: 'sun-5', name: 'Gold aviator', image: pic('sun-5'), shape: 'aviator', wearers: ['men', 'women'], sun: true, note: 'Green lenses, gold rim.' },
]

/** General fitting advice, a starting point only. */
export const faces: Record<Face, { name: string; shapes: Shape[]; line: string }> = {
  round: { name: 'Round', shapes: ['rectangle', 'square', 'cat-eye'], line: 'Straight edges add some angle to a soft outline.' },
  oval: { name: 'Oval', shapes: ['square', 'round', 'aviator', 'rectangle', 'cat-eye'], line: 'Most shapes sit well. Choose a width close to your own.' },
  square: { name: 'Square', shapes: ['round', 'oval', 'aviator', 'half-rim'], line: 'Curves soften a strong jaw and brow.' },
  heart: { name: 'Heart', shapes: ['oval', 'round', 'half-rim', 'aviator'], line: 'Lighter, rounder frames balance a wider forehead.' },
}

export const shapeNames: Record<Shape, string> = {
  round: 'Round', rectangle: 'Rectangle', square: 'Square', 'cat-eye': 'Cat-eye', oval: 'Oval', 'half-rim': 'Half rim', aviator: 'Aviator',
}
