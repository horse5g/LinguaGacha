export type GameFont = { face: FontFace; name: string };
const fonts = new Map<string, GameFont>();
export function sessionFont(key: string) {
  return fonts.get(key);
}
export function rememberFont(key: string, font: GameFont | undefined) {
  const old = fonts.get(key);
  if (old && old !== font) document.fonts.delete(old.face);
  if (font) fonts.set(key, font);
  else fonts.delete(key);
}
