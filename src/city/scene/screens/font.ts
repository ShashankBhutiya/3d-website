import url from "@fontsource/dela-gothic-one/files/dela-gothic-one-latin-400-normal.woff2?url";

/** The page's display face under a name of its own, so signs in the city never wait for the page's font service. */
export const SIGN_FACE = `"Yugma Signs", "Dela Gothic One", "Arial Black", "Noto Sans", sans-serif`;

let loaded: Promise<void> | undefined;
export function signFont() {
  loaded ??= new FontFace("Yugma Signs", `url(${url}) format("woff2")`)
    .load()
    .then((f) => void document.fonts.add(f))
    .catch(() => {});
  return loaded;
}
