// ─── Photo gallery ───────────────────────────────────────────────────────────
// To use real photos: drop the image files into  public/photos/  and put the file
// name in `src`, e.g.  src: 'photos/childhood-1.jpg'. Leave `src` empty for a
// placeholder card. Add or remove entries freely; captions are optional.
export type Photo = { src: string; caption: string }
export type Album = { title: string; photos: Photo[] }

export const ALBUMS: Album[] = [
  {
    title: 'Recent photographs',
    photos: [{ src: 'photos/nini-1.webp', caption: 'Still shining, every day' }],
  },
]
