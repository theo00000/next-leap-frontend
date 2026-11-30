"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MAX_POSTER_BYTES, validatePoster, type OpportunityDraft } from "./opportunity-draft";

type Poster = NonNullable<OpportunityDraft["poster"]>;

const previewHeight = 700;
const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10];

async function matchesImageFormat(file: File) {
  const bytes = new Uint8Array(await file.slice(0, pngSignature.length).arrayBuffer());
  return file.type === "image/png"
    ? pngSignature.every((value, index) => bytes[index] === value)
    : bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
}

function encodeLocalPoster(image: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, previewHeight / Math.max(image.naturalWidth, image.naturalHeight));
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("Canvas poster tidak tersedia.");

  context.fillStyle = "white";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const source = canvas.toDataURL("image/jpeg", 0.8);
  if (!source.startsWith("data:image/jpeg;base64,")) throw new Error("Poster gagal diproses.");
  return source;
}

export function OperationPosterField({
  poster,
  error,
  pending,
  onPendingChangeAction,
  onPosterChangeAction,
}: {
  poster: OpportunityDraft["poster"];
  error?: string;
  pending: boolean;
  onPendingChangeAction: (pending: boolean) => void;
  onPosterChangeAction: (poster: OpportunityDraft["poster"], storedSrc?: string, previewSrc?: string) => void;
}) {
  const [fileError, setFileError] = useState<string>();
  const urls = useRef(new Set<string>());
  const currentUrl = useRef<string | undefined>(undefined);
  const mounted = useRef(false);

  useEffect(() => {
    const objectUrls = urls.current;
    mounted.current = true;
    return () => {
      mounted.current = false;
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
      objectUrls.clear();
    };
  }, []);

  function release(url: string | undefined) {
    if (url && urls.current.delete(url)) URL.revokeObjectURL(url);
  }

  async function selectPoster(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    setFileError(undefined);
    if (!(file.type === "image/jpeg" || file.type === "image/png")) {
      setFileError("Gunakan berkas JPG atau PNG.");
      return;
    }
    if (file.size > MAX_POSTER_BYTES) {
      setFileError("Ukuran poster maksimal 5 MB.");
      return;
    }

    onPendingChangeAction(true);
    let url: string | undefined;

    try {
      const validFormat = await matchesImageFormat(file);
      if (!mounted.current) return;
      if (!validFormat) {
        setFileError("Isi berkas harus sesuai dengan format JPG atau PNG yang dipilih.");
        return;
      }

      url = URL.createObjectURL(file);
      urls.current.add(url);
      const image = new Image();
      image.src = url;
      await image.decode();
      if (!urls.current.has(url)) return;
      const nextPoster: Poster = {
        type: file.type,
        size: file.size,
        width: image.naturalWidth,
        height: image.naturalHeight,
      };
      const storedSrc = encodeLocalPoster(image);
      release(currentUrl.current);
      currentUrl.current = url;
      onPosterChangeAction(nextPoster, storedSrc, url);
    } catch {
      if (mounted.current) setFileError("Poster tidak dapat dibaca. Pilih berkas JPG atau PNG lain.");
    } finally {
      if (url !== currentUrl.current) release(url);
      if (mounted.current) onPendingChangeAction(false);
    }
  }

  const ratioWarning = poster ? validatePoster(poster) : undefined;

  return (
    <div className="space-y-3">
      <Input
        label="Poster"
        name="poster"
        type="file"
        accept="image/jpeg,image/png"
        aria-required="true"
        hint="JPG atau PNG, rasio 4:5, maksimal 5 MB. Poster diproses di peramban ini."
        error={fileError ?? error ?? ratioWarning}
        disabled={pending}
        onChange={selectPoster}
        className="file:mr-3 file:cursor-pointer file:font-semibold file:text-secondary"
      />
      {pending && <p role="status" className="text-sm text-muted-foreground">Memproses poster…</p>}
      {poster && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p role="status" className="text-sm text-muted-foreground">
            {poster.width} × {poster.height} px{!ratioWarning && " · Rasio sesuai"}
          </p>
          <Button variant="secondary" disabled={pending} onClick={() => {
            release(currentUrl.current);
            currentUrl.current = undefined;
            setFileError(undefined);
            onPosterChangeAction(null);
          }}>
            Hapus poster
          </Button>
        </div>
      )}
    </div>
  );
}
