"use client";

import { useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const MAX_PHOTOS = 4;
const MAX_SOURCE_SIZE = 20 * 1024 * 1024;
const MAX_DIMENSION = 1600;
const WEBP_QUALITY = 0.82;

function loadImage(file: File) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("No se pudo leer la imagen. Usa JPG, PNG o WebP."));
    };
    image.src = url;
  });
}

async function convertToWebp(file: File) {
  if (!file.type.startsWith("image/")) {
    throw new Error("El archivo no es una imagen.");
  }
  if (file.size > MAX_SOURCE_SIZE) {
    throw new Error("La imagen supera los 20 MB.");
  }

  const image = await loadImage(file);
  const scale = Math.min(
    1,
    MAX_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight)
  );
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("No se pudo procesar la imagen.");
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, width, height);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/webp", WEBP_QUALITY);
  });

  if (!blob) throw new Error("No se pudo convertir la imagen a WebP.");
  return blob;
}

function randomId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function ProductPhotos({
  photos,
  onChange,
}: {
  photos: string[];
  onChange: (photos: string[]) => void;
}) {
  const supabase = useMemo(() => createClient(), []);
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const available = MAX_PHOTOS - photos.length;
    if (available <= 0) {
      setError(`Puedes subir hasta ${MAX_PHOTOS} fotos por producto.`);
      return;
    }

    setUploading(true);
    setError(null);
    const selected = Array.from(files).slice(0, available);
    let next = [...photos];

    try {
      for (let index = 0; index < selected.length; index += 1) {
        setProgress(`Optimizando ${index + 1} de ${selected.length}…`);
        const blob = await convertToWebp(selected[index]);
        const extension = blob.type.includes("webp")
          ? "webp"
          : blob.type.includes("png")
            ? "png"
            : "jpg";
        const path = `productos/${randomId()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("productos")
          .upload(path, blob, {
            contentType: blob.type || "image/webp",
            cacheControl: "31536000",
            upsert: false,
          });

        if (uploadError) throw uploadError;

        const { data } = supabase.storage.from("productos").getPublicUrl(path);
        next = [...next, data.publicUrl];
      }
      onChange(next);
    } catch (uploadError) {
      onChange(next);
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "No se pudo subir la imagen."
      );
    } finally {
      setUploading(false);
      setProgress("");
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function makeCover(index: number) {
    if (index === 0) return;
    const next = [...photos];
    const [selected] = next.splice(index, 1);
    onChange([selected, ...next]);
  }

  function removePhoto(index: number) {
    onChange(photos.filter((_, current) => current !== index));
  }

  return (
    <div className="photo-uploader">
      <div className="photo-uploader-head">
        <div>
          <p className="photo-uploader-title">Fotos del producto</p>
          <p className="photo-uploader-help">
            Hasta {MAX_PHOTOS} fotos. Se convierten automáticamente a WebP para
            cargar rápido. La primera es la portada.
          </p>
        </div>
        <label
          className={`photo-add ${uploading ? "is-busy" : ""}`}
          aria-disabled={uploading}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
            multiple
            disabled={uploading || photos.length >= MAX_PHOTOS}
            onChange={(event) => handleFiles(event.target.files)}
          />
          {uploading ? progress : "+ Agregar fotos"}
        </label>
      </div>

      {photos.length === 0 ? (
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="photo-empty"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <circle cx="8.5" cy="9" r="1.5" />
            <path d="M21 15l-4.5-4.5L7 20" />
          </svg>
          <span>Subir la primera foto</span>
          <small>JPG, PNG, WebP o HEIC · se optimiza a WebP</small>
        </button>
      ) : (
        <div className="photo-grid">
          {photos.map((photo, index) => (
            <div key={`${photo}-${index}`} className="photo-tile">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo} alt={`Foto ${index + 1}`} loading="lazy" />
              {index === 0 ? (
                <span className="photo-cover">Portada</span>
              ) : null}
              <div className="photo-tile-actions">
                {index > 0 ? (
                  <button type="button" onClick={() => makeCover(index)}>
                    Portada
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => removePhoto(index)}
                  className="photo-remove"
                >
                  Quitar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {error ? <p className="photo-error">{error}</p> : null}
    </div>
  );
}
