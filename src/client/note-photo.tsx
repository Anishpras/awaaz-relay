import { useEffect, useRef, useState } from "react";

type Props = {
  file?: File;
  onSelect: (value: File | undefined) => void;
  onError: (message: string) => void;
  send: () => void;
};

export function NotePhoto({ file, onSelect, onError, send }: Props) {
  const picker = useRef<HTMLInputElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const generation = useRef(0);
  const [camera, setCamera] = useState<"off" | "starting" | "live">("off");
  const [dragging, setDragging] = useState(false);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!file) {
      setUrl("");
      return;
    }
    const src = URL.createObjectURL(file);
    setUrl(src);
    return () => URL.revokeObjectURL(src);
  }, [file]);

  function stopCamera() {
    generation.current++;
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    if (video.current) video.current.srcObject = null;
  }
  function back() {
    stopCamera();
    setCamera("off");
    setBusy(false);
  }
  useEffect(() => {
    const hide = () => {
      if (document.hidden && stream.current) back();
    };
    const leave = () => back();
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", leave);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", leave);
      stopCamera();
    };
  }, []);

  async function openCamera() {
    onError("");
    const id = ++generation.current;
    setCamera("starting");
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1920 },
          height: { ideal: 1440 },
        },
        audio: false,
      });
      if (id !== generation.current || !video.current || document.hidden) {
        media.getTracks().forEach((track) => track.stop());
        if (id === generation.current) back();
        return;
      }
      stream.current = media;
      media.getVideoTracks()[0]?.addEventListener(
        "ended",
        () => {
          if (id === generation.current) {
            back();
            onError("Camera disconnected. Reopen it or choose a photo.");
          }
        },
        { once: true },
      );
      video.current.srcObject = media;
      await video.current.play();
      if (id === generation.current) setCamera("live");
    } catch {
      if (id !== generation.current) return;
      back();
      onError(
        "Camera unavailable. Allow camera access in your browser or choose a photo.",
      );
    }
  }
  async function select(files: FileList | null) {
    if (!files?.length) return;
    const photo = files[0];
    if (
      files.length !== 1 ||
      !photo ||
      !["image/jpeg", "image/png"].includes(photo.type) ||
      photo.size > 3000000
    ) {
      onError("Choose one JPEG or PNG up to 3 MB.");
      return;
    }
    const id = ++generation.current;
    setBusy(true);
    const src = URL.createObjectURL(photo);
    try {
      const image = new Image();
      image.src = src;
      await image.decode();
      if (id === generation.current) {
        onSelect(photo);
        onError("");
      }
    } catch {
      if (id === generation.current)
        onError("This photo could not be opened. Try a different image.");
    } finally {
      URL.revokeObjectURL(src);
      if (id === generation.current) setBusy(false);
    }
  }
  function take() {
    const source = video.current;
    if (!source?.videoWidth || !source.videoHeight) return;
    const id = generation.current;
    const canvas = document.createElement("canvas");
    const scale = Math.min(
      1,
      1920 / Math.max(source.videoWidth, source.videoHeight),
    );
    canvas.width = Math.round(source.videoWidth * scale);
    canvas.height = Math.round(source.videoHeight * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      onError("Couldn’t capture this photo. Try again.");
      return;
    }
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    setBusy(true);
    canvas.toBlob(
      (blob) => {
        if (id !== generation.current) return;
        setBusy(false);
        if (!blob || blob.size > 3000000) {
          onError(
            "Couldn’t save this photo. Try again or choose a smaller image.",
          );
          return;
        }
        back();
        onSelect(new File([blob], "Family note.jpg", { type: "image/jpeg" }));
        onError("");
      },
      "image/jpeg",
      0.88,
    );
  }
  return (
    <>
      <input
        hidden
        ref={picker}
        type="file"
        accept="image/jpeg,image/png"
        aria-label="Photo of a note"
        onChange={(e) => {
          void select(e.currentTarget.files);
          e.currentTarget.value = "";
        }}
      />
      {camera === "off" ? (
        <>
          <button
            type="button"
            className="note-drop"
            data-dragging={dragging}
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = "copy";
              setDragging(true);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null))
                setDragging(false);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              void select(e.dataTransfer.files);
            }}
            onClick={() => picker.current?.click()}
          >
            {url && file ? (
              <>
                <img src={url} alt="Selected note preview" />
                <strong>{file.name}</strong>
              </>
            ) : (
              <>
                <svg
                  aria-hidden="true"
                  width="36"
                  height="36"
                  viewBox="0 0 32 32"
                  stroke="currentColor"
                  fill="none"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M16 20V4m-7 7 7-7 7 7M4 19v6q0 3 3 3h18q3 0 3-3v-6" />
                </svg>
                <strong>
                  {dragging
                    ? "Drop your photo here"
                    : "Drag and drop a photo here"}
                </strong>
              </>
            )}
            <span>
              {busy
                ? "Checking photo…"
                : file
                  ? "Choose another photo"
                  : "Choose a photo"}
            </span>
            {!file && <small>JPEG or PNG · Up to 3 MB</small>}
          </button>
          <div className="note-actions">
            <button type="button" disabled={busy} onClick={openCamera}>
              <svg
                width="21"
                height="21"
                viewBox="0 0 24 24"
                aria-hidden="true"
                stroke="currentColor"
                strokeWidth="1.8"
                fill="none"
              >
                <path d="M3 6h4l2-3h6l2 3h4v14H3z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
              Open camera
            </button>
            {file && (
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  onSelect(undefined);
                  onError("");
                }}
              >
                Remove
              </button>
            )}
          </div>
          <p className="note-info">
            Only send photos you have permission to share. Your photo stays here
            until you send it.
          </p>
          <button
            type="button"
            className={file ? "use-text" : ""}
            disabled={!file || busy}
            onClick={send}
          >
            Send to Sarvam
          </button>
        </>
      ) : (
        <>
          <video
            ref={video}
            className="note-camera"
            aria-label="Camera preview"
            muted
            playsInline
            autoPlay
          />
          <p role="status">
            {camera === "starting"
              ? "Waiting for camera access…"
              : "Fit the whole note in the frame."}
          </p>
          <div className="note-actions">
            <button type="button" onClick={back}>
              Go back
            </button>
            <button
              type="button"
              className="use-text"
              disabled={camera !== "live" || busy}
              onClick={take}
            >
              Take photo
            </button>
          </div>
        </>
      )}
    </>
  );
}
