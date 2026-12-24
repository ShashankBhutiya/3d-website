/** Whether this browser has registered: its own window is lit in the city. Holds the date only, nothing about the person. */
const KEY = "yugma_lit";
let lit: boolean | null = null;

export function registered() {
  if (lit === null)
    try {
      lit = !!localStorage.getItem(KEY);
    } catch {
      lit = false;
    }
  return lit;
}
export function lightMine() {
  lit = true;
  try {
    localStorage.setItem(KEY, String(Date.now()));
  } catch {
    // storage blocked: lit until the page is left
  }
}
