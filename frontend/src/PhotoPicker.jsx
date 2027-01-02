import { useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, X, Aperture, SwitchCamera } from "lucide-react";
import { useToast } from "./ui";

const MAX = 3;
const MAX_SIZE = 5 * 1024 * 1024;

export default function PhotoPicker({ files, setFiles }) {
  const toast = useToast();
  const video = useRef(null);
  const nativeCamera = useRef(null);
  const [camera, setCamera] = useState(false);
  const [facing, setFacing] = useState("environment");
  const [ready, setReady] = useState(false);
  const [urls, setUrls] = useState([]);

  const full = files.length >= MAX;

  useEffect(() => {
    const next = files.map((f) => URL.createObjectURL(f));
    setUrls(next);
    return () => next.forEach((u) => URL.revokeObjectURL(u));
  }, [files]);

  useEffect(() => {
    if (!camera) return;
    let stream;
    let cancelled = false;
    setReady(false);

    navigator.mediaDevices
      .getUserMedia({
        video: { facingMode: facing, width: { ideal: 1600 } },
      })
      .then((s) => {
        if (cancelled) return s.getTracks().forEach((t) => t.stop());
        stream = s;
        if (video.current) video.current.srcObject = s;
      })
      .catch(() => {
        if (cancelled) return;
        setCamera(false);
        toast("Camera not available. Please allow camera access.", "error");
      });

    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [camera, facing]);

  function add(list) {
    const picked = [...list];
    const valid = picked.filter(
      (f) => ["image/jpeg", "image/png"].includes(f.type) && f.size <= MAX_SIZE,
    );

    if (valid.length < picked.length || files.length + valid.length > MAX) {
      toast("Attach up to 3 JPG/PNG photos, 5 MB each.", "error");
    }

    setFiles((old) => [...old, ...valid].slice(0, MAX));
  }

  function pick(e) {
    add(e.target.files);
    e.target.value = "";
  }

  function openCamera() {
    if (navigator.mediaDevices?.getUserMedia) setCamera(true);
    else nativeCamera.current.click();
  }

  function capture() {
    const v = video.current;
    const scale = Math.min(1, 1600 / Math.max(v.videoWidth, v.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = v.videoWidth * scale;
    canvas.height = v.videoHeight * scale;
    canvas.getContext("2d").drawImage(v, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) return toast("Could not capture photo.", "error");
        add([
          new File([blob], `camera-${Date.now()}.jpg`, { type: "image/jpeg" }),
        ]);
        setCamera(false);
      },
      "image/jpeg",
      0.85,
    );
  }

  const option =
    "flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-2 text-xs font-bold transition hover:-translate-y-0.5 hover:shadow-md active:scale-95";

  return (
    <div className="min-w-0 space-y-3 sm:col-span-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-600">Photo Evidence</span>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">
          {files.length}/{MAX}
        </span>
      </div>

      {!full && (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={openCamera}
            className={`${option} border-[#102b46] bg-[#102b46] text-white`}
          >
            <Camera size={24} className="text-[#ffc20e]" />
            Open Camera
          </button>

          <label
            className={`${option} cursor-pointer border-slate-300 bg-slate-50 text-[#102b46] hover:border-[#102b46]`}
          >
            <ImagePlus size={24} />
            Upload Image
            <input
              type="file"
              accept="image/jpeg,image/png"
              multiple
              className="sr-only"
              onChange={pick}
            />
          </label>
        </div>
      )}

      <input
        ref={nativeCamera}
        type="file"
        accept="image/jpeg,image/png"
        capture="environment"
        className="hidden"
        onChange={pick}
      />

      {files.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:max-w-md">
          {files.map((f, i) => (
            <div
              key={`${f.name}-${i}`}
              className="relative aspect-square overflow-hidden rounded-xl border border-slate-200"
            >
              <img
                src={urls[i]}
                alt={`Evidence ${i + 1}`}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                aria-label="Remove photo"
                onClick={() => setFiles(files.filter((_, n) => n !== i))}
                className="absolute right-1.5 top-1.5 rounded-full bg-red-600 p-1.5 text-white shadow"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      <p className="text-[11px] text-slate-400">
        JPG or PNG, maximum 5 MB per image.
      </p>

      {camera && (
        <div
          role="dialog"
          aria-label="Camera"
          className="fixed inset-0 z-50 flex flex-col bg-black sm:items-center sm:justify-center sm:bg-black/80 sm:p-6"
        >
          <div className="flex min-h-0 w-full flex-1 flex-col bg-black sm:max-h-[640px] sm:max-w-2xl sm:overflow-hidden sm:rounded-3xl">
            <video
              ref={video}
              autoPlay
              playsInline
              muted
              onLoadedMetadata={() => setReady(true)}
              className="min-h-0 w-full flex-1 object-contain"
            />

            <div className="flex items-center justify-around p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-white">
              <button
                type="button"
                aria-label="Close camera"
                onClick={() => setCamera(false)}
                className="rounded-full bg-white/15 p-3"
              >
                <X size={22} />
              </button>
              <button
                type="button"
                aria-label="Take photo"
                disabled={!ready}
                onClick={capture}
                className="rounded-full bg-[#ffc20e] p-5 text-[#102b46] ring-4 ring-white/30 transition active:scale-90 disabled:opacity-40"
              >
                <Aperture size={30} />
              </button>
              <button
                type="button"
                aria-label="Switch camera"
                onClick={() =>
                  setFacing(facing === "user" ? "environment" : "user")
                }
                className="rounded-full bg-white/15 p-3"
              >
                <SwitchCamera size={22} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}