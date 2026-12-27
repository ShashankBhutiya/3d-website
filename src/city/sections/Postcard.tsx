import { useEffect, useRef, useState } from "react";
import type { Card } from "../postcard";
import { canPhotograph } from "../live/shot";
import { lockScroll } from "../../shared/scroll";
import { Button } from "../../shared/ui/Button";

/** The button, the blink of the shutter and the finished card. */
export function PostcardButton({ registered = false, className = "cy-link", children }: { registered?: boolean; className?: string; children: string }) {
  const [busy, setBusy] = useState(false);
  const [card, setCard] = useState<Card | null>(null);
  const [failed, setFailed] = useState(false);
  const [can, setCan] = useState(canPhotograph);
  useEffect(() => {
    if (can) return;
    const t = window.setInterval(() => setCan(canPhotograph()), 1000);
    return () => window.clearInterval(t);
  }, [can]);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!card) return;
    dialog.current?.showModal();
    lockScroll(true);
    return () => {
      lockScroll(false);
      URL.revokeObjectURL(card.url);
    };
  }, [card]);
  if (!can) return null;
  const take = async () => {
    setBusy(true);
    setFailed(false);
    const made = await import("../postcard").then((m) => m.makePostcard(registered)).catch(() => null);
    setBusy(false);
    setFailed(!made);
    setCard(made);
  };
  const share = async () => {
    if (!card) return;
    try {
      await navigator.share({ files: [card.file], text: registered ? "I'm in for YUGMA 1.0, Indore. www.yugmahack.xyz" : "Indore right now, at YUGMA 1.0. www.yugmahack.xyz" });
    } catch {
      // closed without sending
    }
  };
  const canShare = !!card && typeof navigator.canShare === "function" && navigator.canShare({ files: [card.file] });
  return (
    <>
      <button type="button" className={className} onClick={() => void take()} disabled={busy}>
        {busy ? "Hold still…" : children}
      </button>
      {failed && (
        <span className="cy-postcard__sorry" role="alert">
          The picture didn't come out. Try once more.
        </span>
      )}
      {busy && <div className="cy-shutter" aria-hidden />}
      {card && (
        <dialog ref={dialog} className="cy-postcard" aria-label="Your postcard" onClose={() => setCard(null)} onClick={(e) => e.target === dialog.current && dialog.current?.close()}>
          <img src={card.url} alt={card.alt} />
          <div className="cy-postcard__row">
            {canShare && (
              <Button variant="primary" onClick={() => void share()}>
                Share
              </Button>
            )}
            {canShare ? (
              <a className="cy-link" href={card.url} download={card.file.name}>
                Save picture
              </a>
            ) : (
              <Button href={card.url} download={card.file.name} variant="primary">
                Save picture
              </Button>
            )}
            <button type="button" className="cy-link" onClick={() => dialog.current?.close()}>
              Close
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}
