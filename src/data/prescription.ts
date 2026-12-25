/** An invented example with the usual columns of a prescription, not a person's record. */
export type RxId = 'sph' | 'cyl' | 'axis' | 'add'
export const rx: { id: RxId; short: string; name: string; right: string; left: string; line: string }[] = [
  { id: 'sph', short: 'SPH', name: 'Sphere', right: '-2.00', left: '-2.25', line: 'The main power. Minus is for short sight, plus is for long sight. The further from zero, the stronger the lens.' },
  { id: 'cyl', short: 'CYL', name: 'Cylinder', right: '-0.75', left: '-0.25', line: 'For astigmatism, when the eye smears things in one direction. An empty box means you have none.' },
  { id: 'axis', short: 'AXIS', name: 'Axis', right: '90', left: '180', line: 'The direction the cylinder is turned to, from 1 to 180 degrees.' },
  { id: 'add', short: 'ADD', name: 'Addition', right: '+1.50', left: '+1.50', line: 'Extra power for reading. It is used in bifocal, progressive and trifocal lenses.' },
]
