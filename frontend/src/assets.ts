// Carregamento dinâmico do vite para o servidor de assets (portraits e whole)
export const portraitModules = import.meta.glob<{ default: string }>(
  "./assets/portraits/*.png",
  { eager: true }
);

export const wholeModules = import.meta.glob<{ default: string }>(
  "./assets/whole/*.png",
  { eager: true }
);

export const iconModules = import.meta.glob<{ default: string }>(
  "./assets/icons/*.png",
  { eager: true }
);

export const weaponModules = import.meta.glob<{ default: string }>(
  "./assets/weapons/*.png",
  { eager: true }
);

export function getPortraitSrc(name: string): string {
  const file = toAssetFileName(name);
  return portraitModules[`./assets/portraits/${file}.png`]?.default ?? "";
}

export function getWepImgSrc(name: string): string {
  const file = toAssetFileName(name);
  return weaponModules[`./assets/weapons/${file}.png`]?.default
    ?? weaponModules[`./assets/weapons/${name.trim()}.png`]?.default
    ?? "";
}

export function getElementIconSrc(element: string): string {
  return iconModules[`./assets/icons/${element.toLowerCase()}.png`]?.default ?? "";
}

export function getWholeSrc(name: string): string {
  const file = toAssetFileName(name);
  return wholeModules[`./assets/whole/${file}.png`]?.default;
}

export function toAssetFileName(name: string): string {
  return name
    .trim()
    .replace(/[:/\\?*"<>|\s]+/g, '_'); // "Nemesis: Gnosis" -> "Nemesis_Gnosis"
}
