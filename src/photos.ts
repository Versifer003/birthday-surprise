// ─── Photo gallery ───────────────────────────────────────────────────────────
// To use real photos: drop the image files into  public/photos/  and put the file
// name in `src`, e.g.  src: 'photos/childhood-1.jpg'. Leave `src` empty for a
// placeholder card. Add or remove entries freely; captions are optional.
export type Photo = { src: string; caption: string }
export type Album = { title: string; photos: Photo[] }

export const ALBUMS: Album[] = [
  {
    title: 'Childhood memories',
    photos: [
      { src: '', caption: 'Tiny hands, big dreams' },
      { src: '', caption: 'Where it all began' },
    ],
  },
  {
    title: 'Family photographs',
    photos: [
      { src: '', caption: 'Home is wherever we are together' },
      { src: '', caption: 'Our favourite people' },
    ],
  },
  {
    title: 'Funny moments',
    photos: [
      { src: '', caption: 'The giggles that never stopped' },
      { src: '', caption: "Nobody's watching, right?" },
    ],
  },
  {
    title: 'Special memories',
    photos: [
      { src: '', caption: 'Days we will never forget' },
      { src: '', caption: 'Hearts full, always' },
    ],
  },
  {
    title: 'Recent photographs',
    photos: [
      { src: '', caption: 'Still shining, every day' },
      { src: '', caption: 'And so many more to come' },
    ],
  },
]
