"use client";
import { useEffect, useRef, useState } from "react";

type InstallEvent = Event & { prompt: () => Promise<unknown> };

export function Install() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [prompt, setPrompt] = useState<InstallEvent>();
  const [installed, setInstalled] = useState(false);
  const [saved, setSaved] = useState(false);
  const [ios, setIos] = useState(false);
  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)");
    const complete = () => {
      dialog.current?.close();
      setInstalled(true);
    };
    if (
      standalone.matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone
    )
      complete();
    setIos(
      /iPhone|iPad|iPod/.test(navigator.userAgent) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1),
    );
    const available = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", available);
    window.addEventListener("appinstalled", complete);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { updateViaCache: "none" })
        .then(() => navigator.serviceWorker.ready)
        .then(() => setSaved(true))
        .catch(() => setSaved(false));
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", available);
      window.removeEventListener("appinstalled", complete);
    };
  }, []);
  if (installed) return null;
  return (
    <>
      <button
        className="install-open"
        type="button"
        onClick={() => dialog.current?.showModal()}
      >
        Install
      </button>
      <dialog
        className="input-panel install-panel"
        aria-label="Install Awaaz Relay"
        ref={dialog}
      >
        <h2>Keep Awaaz within reach</h2>
        <p>Open straight to your conversation from the home screen.</p>
        {prompt && (
          <button
            className="use-text"
            type="button"
            onClick={async () => {
              try {
                await prompt.prompt();
              } catch {
                /* The browser menu remains available. */
              } finally {
                setPrompt(undefined);
              }
            }}
          >
            Install Awaaz Relay
          </button>
        )}
        {ios ? (
          <p>
            In Safari, tap <strong>Share</strong>, then{" "}
            <strong>Add to Home Screen</strong>. Turn on{" "}
            <strong>Open as Web App</strong> if shown and tap{" "}
            <strong>Add</strong>.
          </p>
        ) : (
          <p>
            In Chrome, open the browser menu and choose{" "}
            <strong>Add to Home screen</strong> or{" "}
            <strong>Install Awaaz Relay</strong>. If prompted, choose Install.
          </p>
        )}
        <p>
          {saved
            ? "Offline text replies are ready in this browser."
            : "Open the app online once after installation to prepare offline text replies."}{" "}
          Speech and captions need an internet connection.
        </p>
        <button type="button" onClick={() => dialog.current?.close()}>
          Close
        </button>
      </dialog>
    </>
  );
}
