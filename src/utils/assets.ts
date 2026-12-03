/**
 * Resolves a public/ asset path safely under both root (/) and GitHub Pages (/ImSuitedUp/).
 * Never use leading slashes for public assets; always pass e.g. 'images/editorial/hero-tailoring.jpg'.
 */
export function assetUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const cleanRel = relativePath.replace(/^\/+/, '');
  return `${cleanBase}${cleanRel}`;
}
