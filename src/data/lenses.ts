/** The six lens types listed on the shop's old website, explained in plain words. */
export type LensId = 'anti-reflective' | 'blue-cut' | 'photochromic' | 'bifocal' | 'progressive' | 'trifocal'

export const lenses: { id: LensId; name: string; line: string }[] = [
  { id: 'anti-reflective', name: 'Anti-reflective', line: 'A coating that cuts glare from headlights and screens. Here, the lens on the right has it.' },
  { id: 'blue-cut', name: 'Blue cut', line: 'Filters part of the blue light, so the lens gives off a faint blue reflection.' },
  { id: 'photochromic', name: 'Photochromic', line: 'Clear indoors. Darkens by itself in sunlight.' },
  { id: 'bifocal', name: 'Bifocal', line: 'Two powers in one lens: far on top, near in the small window below.' },
  { id: 'progressive', name: 'Progressive', line: 'Far, middle and near in one lens, with no visible line.' },
  { id: 'trifocal', name: 'Trifocal', line: 'Three powers with visible lines: far, middle and near.' },
]
