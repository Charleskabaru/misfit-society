/** Resolves bundled product photos under the deploy base path. */
export function assetUrl(path: string): string {
  const match = path.match(/^\/src\/assets\/images\/(.+)$/);
  return match ? `${import.meta.env.BASE_URL}images/${match[1]}` : path;
}
