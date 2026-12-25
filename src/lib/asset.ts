/** Address of a file in `public`, also when the site lives in a folder (GitHub Pages). */
export const asset = (path: string) => import.meta.env.BASE_URL + path
