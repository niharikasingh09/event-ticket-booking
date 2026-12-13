/**
 * Photos are optional. Any image in src/assets/photos named after a category (or "hero") is used automatically;
 * with none present the glob is empty and the coloured poster artwork is shown instead.
 */
const files = import.meta.glob('../assets/photos/*.{jpg,jpeg,webp,png,avif}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const byName = new Map(
  Object.entries(files).map(([path, url]) => [path.split('/').pop()!.replace(/\.[^.]+$/, '').toLowerCase(), url]),
);

export const photoUrl = (name: string): string | undefined => byName.get(name.trim().toLowerCase());
