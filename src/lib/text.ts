/** First letter up: the copy in site.json is written lowercase, the brand way. */
export const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s)
export const two = (i: number) => String(i).padStart(2, '0')
