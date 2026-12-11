export function genreLabel(book) {
  if (!book) return '';
  if (book.genre && typeof book.genre === 'object') return book.genre.name ?? '';
  return book.genre ?? book.genreName ?? '';
}

// Deterministic cover colour from the title, used when a book has no cover image.
export function coverColor(seed = '') {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 360;
  }
  return `hsl(${hash} 38% 32%)`;
}

// The list endpoint may return an array or an object wrapping one.
export function toList(data) {
  if (Array.isArray(data)) return data;
  return data?.data ?? data?.books ?? data?.items ?? [];
}
