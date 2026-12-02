"use client";

import { useEffect, useRef, useState } from "react";
import { WHATSAPP_DISPLAY } from "@/lib/share-message";

type PosterProduct = {
  brand: string;
  model: string;
  storage: string | null;
  color: string | null;
  condition: string;
  grade: string | null;
  battery_health: number | null;
  price_usd: number;
  stock: number;
  face_id?: boolean | null;
  true_tone?: boolean | null;
  photos: string[] | null;
  category: { name: string; slug?: string } | null;
};

const WIDTH = 1080;
const HEIGHT = 1350;
const EXPORT_SCALE = 2;

function formatStorage(storage: string | null) {
  if (!storage) return null;
  const value = storage.trim();
  if (/^\d+$/.test(value)) {
    const size = Number(value);
    return size >= 1024 ? `${size / 1024} TB` : `${value} GB`;
  }
  return value;
}

function formatModel(model: string) {
  return model
    .trim()
    .replace(/\biphone\b/gi, "iPhone")
    .replace(/\bpro\s*max\b/gi, "Pro Max")
    .replace(/\bpro\b/gi, "Pro")
    .replace(/\bplus\b/gi, "Plus")
    .replace(/\bmini\b/gi, "Mini")
    .replace(/\bair\b/gi, "Air")
    .replace(/\bse\b/gi, "SE");
}

function proxyPhoto(url: string) {
  return url.includes("/storage/v1/object/public/productos/")
    ? `/api/foto?url=${encodeURIComponent(url)}`
    : url;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
    image.src = src;
  });
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function drawContain(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number
) {
  const scale = Math.min(width / image.width, height / image.height);
  const drawWidth = image.width * scale;
  const drawHeight = image.height * scale;
  ctx.drawImage(
    image,
    x + (width - drawWidth) / 2,
    y + (height - drawHeight) / 2,
    drawWidth,
    drawHeight
  );
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function fitFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  start: number,
  min: number
) {
  let size = start;
  while (size > min && ctx.measureText(text).width > maxWidth) {
    size -= 2;
  }
  return size;
}

async function renderPoster(
  canvas: HTMLCanvasElement,
  product: PosterProduct
) {
  await document.fonts.ready;
  const headingSource = document.querySelector(".publish-title");
  const headingFamily = headingSource
    ? getComputedStyle(headingSource).fontFamily
    : getComputedStyle(document.body).fontFamily;
  const family = headingFamily || "Arial, sans-serif";

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo crear el lienzo.");

  const photoUrl = product.photos?.[0];
  const [logo, photo] = await Promise.all([
    loadImage("/brand/isotipo-1024.png").catch(() => null),
    photoUrl
      ? loadImage(proxyPhoto(photoUrl)).catch(() => null)
      : Promise.resolve(null),
  ]);

  ctx.setTransform(EXPORT_SCALE, 0, 0, EXPORT_SCALE, 0, 0);
  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  // Fondo
  ctx.fillStyle = "#05040a";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const glowA = ctx.createRadialGradient(80, 60, 10, 80, 60, 780);
  glowA.addColorStop(0, "rgba(124,77,255,0.34)");
  glowA.addColorStop(1, "rgba(124,77,255,0)");
  ctx.fillStyle = glowA;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const glowB = ctx.createRadialGradient(1030, 220, 10, 1030, 220, 650);
  glowB.addColorStop(0, "rgba(95,232,255,0.18)");
  glowB.addColorStop(1, "rgba(95,232,255,0)");
  ctx.fillStyle = glowB;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const glowC = ctx.createRadialGradient(540, 1320, 10, 540, 1320, 600);
  glowC.addColorStop(0, "rgba(124,77,255,0.22)");
  glowC.addColorStop(1, "rgba(124,77,255,0)");
  ctx.fillStyle = glowC;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Aros decorativos
  ctx.strokeStyle = "rgba(155,120,255,0.12)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(WIDTH - 30, -30, 260, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(95,232,255,0.09)";
  ctx.beginPath();
  ctx.arc(10, HEIGHT - 140, 230, 0, Math.PI * 2);
  ctx.stroke();

  // Cabecera de marca
  if (logo) {
    ctx.drawImage(logo, 72, 48, 96, 96);
  }
  ctx.fillStyle = "#f4f0ff";
  ctx.font = `700 46px ${family}`;
  ctx.textAlign = "left";
  ctx.fillText("KRONOSTECH", 188, 112);
  ctx.fillStyle = "#8fe7f2";
  ctx.font = `500 14px ${family}`;
  ctx.fillText("TECNOLOGÍA QUE TRASCIENDE", 190, 142);
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(199,182,255,0.75)";
  ctx.font = `600 14px ${family}`;
  ctx.fillText("TECNOLOGÍA PREMIUM", WIDTH - 72, 106);
  ctx.textAlign = "left";

  ctx.strokeStyle = "rgba(155,120,255,0.18)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(72, 180);
  ctx.lineTo(WIDTH - 72, 180);
  ctx.stroke();

  // Tarjeta de foto
  const cardX = 72;
  const cardY = 208;
  const cardW = WIDTH - 144;
  const cardH = 610;

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 22;
  roundRect(ctx, cardX, cardY, cardW, cardH, 34);
  const cardGradient = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
  cardGradient.addColorStop(0, "#f8f9fb");
  cardGradient.addColorStop(1, "#e7eaf0");
  ctx.fillStyle = cardGradient;
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundRect(ctx, cardX, cardY, cardW, cardH, 34);
  ctx.clip();
  if (photo) {
    drawContain(ctx, photo, cardX + 26, cardY + 26, cardW - 52, cardH - 52);
  } else {
    const placeholder = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
    placeholder.addColorStop(0, "#10151c");
    placeholder.addColorStop(1, "#211634");
    ctx.fillStyle = placeholder;
    ctx.fillRect(cardX, cardY, cardW, cardH);
    if (logo) {
      ctx.globalAlpha = 0.1;
      ctx.drawImage(logo, WIDTH / 2 - 150, cardY + 135, 300, 300);
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.textAlign = "center";
    ctx.font = `600 26px ${family}`;
    ctx.fillText("FOTO DEL PRODUCTO", WIDTH / 2, cardY + cardH / 2 + 10);
    ctx.textAlign = "left";
  }
  ctx.restore();

  // Etiqueta de condición
  const conditionLabel =
    product.condition === "nuevo"
      ? "NUEVO"
      : product.grade
        ? `CLASE ${product.grade}`
        : "USADO";

  ctx.font = `700 15px ${family}`;
  const conditionWidth = ctx.measureText(conditionLabel).width + 40;
  const conditionX = WIDTH - 72 - conditionWidth;
  roundRect(ctx, conditionX, 855, conditionWidth, 38, 19);
  ctx.fillStyle = "rgba(124,77,255,0.2)";
  ctx.fill();
  ctx.strokeStyle = "rgba(155,120,255,0.45)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = "#d9ceff";
  ctx.textAlign = "center";
  ctx.fillText(conditionLabel, conditionX + conditionWidth / 2, 880);
  ctx.textAlign = "left";

  // Categoría
  ctx.fillStyle = "#8fe7f2";
  ctx.font = `700 18px ${family}`;
  ctx.fillText(
    (product.category?.name ?? "TECNOLOGÍA").toUpperCase(),
    72,
    882
  );

  // Nombre del producto
  const title = `${product.brand} ${formatModel(product.model)}`.toUpperCase();
  ctx.fillStyle = "#f4f0ff";
  let titleSize = 58;
  ctx.font = `800 ${titleSize}px ${family}`;
  const titleLines = wrapLines(ctx, title, 920);
  if (titleLines.length > 2) {
    titleSize = 48;
    ctx.font = `800 ${titleSize}px ${family}`;
    titleLines.splice(0, titleLines.length, ...wrapLines(ctx, title, 920));
  }
  if (titleLines.length === 1) {
    titleSize = fitFont(ctx, title, 920, titleSize, 48);
    ctx.font = `800 ${titleSize}px ${family}`;
  }

  let cursorY = 936;
  titleLines.slice(0, 2).forEach((line, index) => {
    ctx.fillText(line, 72, cursorY + index * 58);
  });
  cursorY += titleLines.slice(0, 2).length * 58;

  // Detalles
  const details = [
    formatStorage(product.storage),
    product.battery_health ? `${product.battery_health}%` : null,
    product.color,
  ]
    .filter(Boolean)
    .join(" · ");

  if (details) {
    ctx.fillStyle = "rgba(255,255,255,0.52)";
    ctx.font = `500 22px ${family}`;
    ctx.fillText(details.toUpperCase(), 72, cursorY + 8);
    cursorY += 36;
  }

  ctx.fillStyle = "rgba(199,182,255,0.7)";
  ctx.font = `600 14px ${family}`;
  ctx.fillText(
    "CALIDAD PREMIUM · PRODUCTO CERTIFICADO 100% · GARANTÍA REAL",
    72,
    cursorY + 10
  );
  cursorY += 32;

  // Precio
  const priceY = Math.min(1188, Math.max(1138, cursorY + 74));
  ctx.font = `800 74px ${family}`;
  const priceGradient = ctx.createLinearGradient(72, priceY - 60, 430, priceY);
  priceGradient.addColorStop(0, "#5fe8ff");
  priceGradient.addColorStop(1, "#a78bfa");
  ctx.fillStyle = priceGradient;
  ctx.fillText(`$${Number(product.price_usd).toFixed(2)}`, 72, priceY);

  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.font = `600 18px ${family}`;
  ctx.fillText(
    product.stock > 1 ? `${product.stock} DISPONIBLES` : "ÚLTIMA UNIDAD",
    WIDTH - 72,
    priceY - 8
  );
  ctx.textAlign = "left";

  // Botón inferior
  const ctaX = 72;
  const ctaY = 1224;
  const ctaW = WIDTH - 144;
  const ctaH = 70;
  const ctaGradient = ctx.createLinearGradient(ctaX, ctaY, ctaX + ctaW, ctaY);
  ctaGradient.addColorStop(0, "#5fe8ff");
  ctaGradient.addColorStop(0.55, "#9fe7f0");
  ctaGradient.addColorStop(1, "#a78bfa");
  roundRect(ctx, ctaX, ctaY, ctaW, ctaH, 35);
  ctx.fillStyle = ctaGradient;
  ctx.fill();

  ctx.fillStyle = "#07050c";
  ctx.font = `800 24px ${family}`;
  ctx.textAlign = "center";
  ctx.fillText(
    `PEDIDOS POR WHATSAPP · ${WHATSAPP_DISPLAY}`,
    WIDTH / 2,
    ctaY + 45
  );
  ctx.textAlign = "left";

  // Pie de marca
  ctx.fillStyle = "rgba(255,255,255,0.3)";
  ctx.font = `500 13px ${family}`;
  ctx.textAlign = "center";
  ctx.fillText(
    "KRONOSTECH · TECNOLOGÍA QUE TRASCIENDE",
    WIDTH / 2,
    1332
  );
  ctx.textAlign = "left";
}

function fileBase(product: PosterProduct) {
  return `KRONOSTECH-${product.brand}-${product.model}`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .toUpperCase();
}

export default function ProductPoster({ product }: { product: PosterProduct }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const blobRef = useRef<Blob | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function generate() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      setStatus("loading");
      setError(null);
      try {
        await renderPoster(canvas, product);
        if (cancelled) return;
        const blob = await new Promise<Blob | null>((resolve) => {
          canvas.toBlob(resolve, "image/png");
        });
        if (cancelled) return;
        if (!blob) throw new Error("No se pudo exportar la imagen.");
        blobRef.current = blob;
        setStatus("ready");
      } catch (renderError) {
        if (cancelled) return;
        setStatus("error");
        setError(
          renderError instanceof Error
            ? renderError.message
            : "No se pudo generar la imagen."
        );
      }
    }
    void generate();
    return () => {
      cancelled = true;
    };
  }, [product]);

  async function downloadBlob(
    blob: Blob,
    extension: "png" | "webp" | "pdf"
  ) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${fileBase(product)}-HD.${extension}`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function downloadPng() {
    if (blobRef.current) void downloadBlob(blobRef.current, "png");
  }

  async function downloadWebp() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/webp", 0.9);
    });
    if (blob) void downloadBlob(blob, "webp");
  }

  async function shareImage() {
    const blob = blobRef.current;
    if (!blob) return;
    const file = new File([blob], `${fileBase(product)}-HD.png`, {
      type: "image/png",
    });
    const data = {
      files: [file],
      title: `KRONOSTECH · ${product.brand} ${product.model}`,
      text: `${product.brand} ${product.model} disponible en KRONOSTECH.`,
    };
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share(data);
        return;
      } catch {
        // Si el usuario cancela, no hacemos nada.
        return;
      }
    }
    await downloadPng();
  }

  async function createPdfBlob() {
    const blob = blobRef.current;
    if (!blob) return null;
    const { PDFDocument } = await import("pdf-lib");
    const pdf = await PDFDocument.create();
    const image = await pdf.embedPng(await blob.arrayBuffer());
    const page = pdf.addPage([WIDTH, HEIGHT]);
    page.drawImage(image, { x: 0, y: 0, width: WIDTH, height: HEIGHT });
    const bytes = await pdf.save();
    return new Blob([bytes as BlobPart], { type: "application/pdf" });
  }

  async function downloadPdf() {
    const pdfBlob = await createPdfBlob();
    if (pdfBlob) void downloadBlob(pdfBlob, "pdf");
  }

  async function shareDocument() {
    const pdfBlob = await createPdfBlob();
    if (!pdfBlob) return;
    const file = new File([pdfBlob], `${fileBase(product)}-HD.pdf`, {
      type: "application/pdf",
    });
    const data = {
      files: [file],
      title: `KRONOSTECH · ${product.brand} ${product.model}`,
      text: `${product.brand} ${product.model} disponible en KRONOSTECH.`,
    };
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share(data);
        return;
      } catch {
        return;
      }
    }
    void downloadBlob(pdfBlob, "pdf");
  }

  async function copyImage() {
    const blob = blobRef.current;
    if (!blob || !navigator.clipboard || !("ClipboardItem" in window)) return;
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="poster-panel">
      <div className="poster-head">
        <div>
          <p className="poster-kicker">Publicidad</p>
          <h2 className="poster-title">Imagen para redes y WhatsApp</h2>
        </div>
        <span className="poster-format">2160 × 2700 · HD</span>
      </div>

      <p className="poster-help">
        Tu logo, foto, modelo, precio y stock en una imagen HD lista para
        Instagram, Facebook, estados de WhatsApp o Marketplace. Usa la portada
        guardada: si cambias fotos, precio o stock, guarda primero.
      </p>

      <div className="poster-layout">
        <div className="poster-preview">
          <canvas
            ref={canvasRef}
            width={WIDTH * EXPORT_SCALE}
            height={HEIGHT * EXPORT_SCALE}
            aria-label="Vista previa de la publicación"
          />
          {status === "loading" ? (
            <span className="poster-loading">Generando imagen…</span>
          ) : null}
        </div>

        <div className="poster-side">
          <div className="poster-note">
            <b>KRONOSTECH</b>
            <span>
              La imagen incluye tu marca, logo, foto, nombre, precio y
              disponibilidad.
            </span>
          </div>

          <button
            type="button"
            onClick={downloadPng}
            disabled={status !== "ready"}
            className="poster-download"
          >
            Descargar PNG HD
          </button>
          <button
            type="button"
            onClick={downloadWebp}
            disabled={status !== "ready"}
            className="poster-secondary"
          >
            Descargar WebP HD
          </button>
          <button
            type="button"
            onClick={downloadPdf}
            disabled={status !== "ready"}
            className="poster-secondary"
          >
            Descargar PDF HD
          </button>
          <button
            type="button"
            onClick={shareDocument}
            disabled={status !== "ready"}
            className="poster-secondary"
          >
            Compartir HD (PDF)
          </button>
          <button
            type="button"
            onClick={shareImage}
            disabled={status !== "ready"}
            className="poster-secondary"
          >
            Compartir imagen
          </button>
          <button
            type="button"
            onClick={copyImage}
            disabled={status !== "ready"}
            className="poster-ghost"
          >
            {copied ? "Imagen copiada" : "Copiar imagen"}
          </button>

          <p className="poster-hint">
            WhatsApp comprime las fotos compartidas como imagen. Para conservar
            la máxima calidad, usa “Compartir HD (PDF)” o envía el PNG HD como
            documento.
          </p>
          {error ? <p className="poster-error">{error}</p> : null}
        </div>
      </div>
    </section>
  );
}
