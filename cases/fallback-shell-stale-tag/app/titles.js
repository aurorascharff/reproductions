// The local production server shares this small in-memory store across routes.
export const titles = (globalThis.postTitles ??= new Map([
  ['first', 'A morning in Oslo'],
  ['second', 'The train to Bergen'],
]))
