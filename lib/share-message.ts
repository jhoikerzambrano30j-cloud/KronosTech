export const WHATSAPP_NUMBER = "584241681296";
export const WHATSAPP_DISPLAY = "+58 424-1681296";

export type ShareProduct = {
  brand: string;
  model: string;
  storage: string | null;
  condition: string;
  grade: string | null;
  battery_health: number | null;
  face_id?: boolean | null;
  true_tone?: boolean | null;
};

function formatStorage(storage: string | null) {
  if (!storage) return null;
  const value = storage.trim();
  if (!value) return null;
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

export function productDisplayName(product: ShareProduct) {
  const model = formatModel(product.model);
  if (/^apple$/i.test(product.brand.trim())) return model;
  if (model.toLowerCase().startsWith(product.brand.toLowerCase())) return model;
  return `${product.brand.trim()} ${model}`.trim();
}

export function buildProductMessage(product: ShareProduct) {
  const title = productDisplayName(product);
  const storage = formatStorage(product.storage);
  const isIphone = /iphone/i.test(product.model);
  const lines: string[] = [];

  lines.push(`📱 ${title}${storage ? ` | ${storage}` : ""}`);

  if (product.battery_health !== null && product.battery_health !== undefined) {
    lines.push(`🔋 Batería al ${product.battery_health}%`);
  }

  if (product.condition === "usado" && product.grade) {
    lines.push(`✨ Clase ${product.grade} · Usado certificado`);
  }

  if (isIphone) {
    const checks: string[] = [];
    if (product.face_id) checks.push("Face ID");
    if (product.true_tone) checks.push("True Tone");

    if (checks.length === 2) {
      lines.push("✅ Todo al 100%: Face ID, True Tone y funciones operativas");
    } else if (checks.length === 1) {
      lines.push(`✅ ${checks[0]} verificado y funciones operativas`);
    } else {
      lines.push("✅ Funciones operativas verificadas");
    }
  } else {
    lines.push("✅ Equipo probado y funcionando");
  }

  lines.push("🔒 Sin piezas cambiadas");
  lines.push("🎁 Incluye: vidrio templado, forro y cargador en su caja");
  lines.push("¡Escríbeme al DM si te interesa! 📩");

  return lines.join("\n\n");
}

export function whatsappShareUrl(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
