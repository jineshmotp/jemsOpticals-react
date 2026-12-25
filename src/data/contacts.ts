/** The four contact lens types listed on the shop's old website, explained in plain words. */
export type ContactId = 'power' | 'colour' | 'multifocal' | 'artificial'
export const contacts: { id: ContactId; name: string; line: string }[] = [
  { id: 'power', name: 'Power', line: 'Does the work of glasses, sitting on the eye itself.' },
  { id: 'colour', name: 'Colour', line: 'Changes how the colour of your eye looks.' },
  { id: 'multifocal', name: 'Multifocal', line: 'Near, middle and far in rings of one lens.' },
  { id: 'artificial', name: 'Artificial', line: 'Painted to match the other eye, for an eye that is scarred or damaged.' },
]
/** Things for looking after glasses, from the shop's old website. check: still kept in the shop? */
export const care = [
  { name: 'Anti-fog cloth', line: 'Helps keep your lenses clear of fog.' },
  { name: 'Lens cleaner', line: 'Takes off fingerprints, smudges, dirt and oil.' },
  { name: 'Eyewear cords', line: 'Hold your glasses when you take them off.' },
  { name: 'Charms for children', line: 'Small removable charms for their frames.' },
]
