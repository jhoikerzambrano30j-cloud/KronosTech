"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import ProductPhotos from "@/components/product-photos";

type FormState = {
  brand: string;
  model: string;
  category_id: string;
  storage: string;
  color: string;
  condition: string;
  grade: string;
  faceId: boolean;
  trueTone: boolean;
  battery: string;
  imei: string;
  imei2: string;
  price: string;
  stock: string;
  status: string;
  notes: string;
  photos: string[];
};

const initial: FormState = {
  brand: "",
  model: "",
  category_id: "",
  storage: "",
  color: "",
  condition: "nuevo",
  grade: "A",
  faceId: false,
  trueTone: false,
  battery: "",
  imei: "",
  imei2: "",
  price: "",
  stock: "1",
  status: "disponible",
  notes: "",
  photos: [],
};

const inputClass =
  "w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-[#5FE8FF]/60";

const labelClass =
  "mb-2 block text-[10px] font-semibold uppercase tracking-[0.22em] text-white/45";

function storagePath(url: string) {
  const marker = "/storage/v1/object/public/productos/";
  const index = url.indexOf(marker);
  if (index === -1) return null;
  return decodeURIComponent(url.slice(index + marker.length).split("?")[0]);
}

type ProductInitial = {
  id: string;
  brand: string;
  model: string;
  category_id: string | null;
  storage: string | null;
  color: string | null;
  condition: string;
  grade: string | null;
  face_id: boolean;
  true_tone: boolean;
  battery_health: number | null;
  imei: string | null;
  imei_2: string | null;
  price_usd: number;
  stock: number;
  status: string;
  notes: string | null;
  photos: string[] | null;
};

export default function ProductForm({
  categories,
  brands,
  product,
}: {
  categories: { id: string; name: string; slug?: string }[];
  brands: { id: string; name: string }[];
  product?: ProductInitial;
}) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const matchedBrand = product
    ? brands.find(
        (brand) =>
          brand.name.trim().toUpperCase() === product.brand.trim().toUpperCase()
      )
    : undefined;
  const [form, setForm] = useState<FormState>(() =>
    product
      ? {
          brand: matchedBrand ? matchedBrand.name.toUpperCase() : "",
          model: product.model,
          category_id: product.category_id ?? "",
          storage: product.storage ?? "",
          color: product.color ?? "",
          condition: product.condition,
          grade: product.grade ?? "A",
          faceId: product.face_id,
          trueTone: product.true_tone,
          battery:
            product.battery_health !== null
              ? String(product.battery_health)
              : "",
          imei: product.imei ?? "",
          imei2: product.imei_2 ?? "",
          price: String(product.price_usd ?? ""),
          stock: String(product.stock ?? 1),
          status: product.status,
          notes: product.notes ?? "",
          photos: product.photos ?? [],
        }
      : {
          ...initial,
          brand: brands[0]?.name.toUpperCase() ?? "",
        }
  );
  const [otherBrand, setOtherBrand] = useState(
    Boolean(product && !matchedBrand)
  );
  const [customBrand, setCustomBrand] = useState(
    product && !matchedBrand ? product.brand : ""
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const selectedCategory = categories.find(
    (category) => category.id === form.category_id
  );
  const uniqueDevice =
    Boolean(form.imei.trim() || form.imei2.trim()) ||
    /iphone|telefono|teléfono/i.test(
      `${selectedCategory?.slug ?? ""} ${selectedCategory?.name ?? ""}`
    );

  function handleBrandChange(value: string) {
    if (value === "__other") {
      setOtherBrand(true);
      setForm((prev) => ({ ...prev, brand: "" }));
      return;
    }
    setOtherBrand(false);
    setForm((prev) => ({ ...prev, brand: value }));
  }

  function update(field: keyof FormState) {
    return (
      event: React.ChangeEvent<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >
    ) => {
      setForm((prev) => ({ ...prev, [field]: event.target.value }));
    };
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const brandName = (otherBrand ? customBrand.toUpperCase() : form.brand).trim();

    if (!brandName || !form.model.trim()) {
      setError("Marca y modelo son obligatorios.");
      return;
    }

    const imeis = [form.imei.trim(), form.imei2.trim()].filter(Boolean);
    if (imeis.some((imei) => !/^\d{15}$/.test(imei))) {
      setError("Cada IMEI debe tener exactamente 15 dígitos.");
      return;
    }

    if (imeis.length === 2 && imeis[0] === imeis[1]) {
      setError("El IMEI 1 y el IMEI 2 deben ser diferentes.");
      return;
    }

    const stock = uniqueDevice ? 1 : Number(form.stock);
    if (!uniqueDevice && (!Number.isInteger(stock) || stock < 0)) {
      setError("La cantidad en inventario debe ser un número entero mayor o igual a 0.");
      return;
    }

    const finalStock = form.status === "vendido" ? 0 : stock;

    setSaving(true);

    const payload = {
      brand: brandName,
      model: form.model.trim(),
      category_id: form.category_id || null,
      storage: form.storage.trim() || null,
      color: form.color.trim() || null,
      condition: form.condition,
      grade: form.grade,
      face_id: form.faceId,
      true_tone: form.trueTone,
      battery_health: form.battery ? Number(form.battery) : null,
      imei: form.imei.trim() || null,
      imei_2: form.imei2.trim() || null,
      price_usd: Number(form.price) || 0,
      stock: finalStock,
      status: form.status,
      notes: form.notes.trim() || null,
      photos: form.photos,
    };

    if (product) {
      const { error } = await supabase
        .from("products")
        .update(payload)
        .eq("id", product.id);

      if (error) {
        setError(error.message);
        setSaving(false);
        return;
      }

      const removed = (product.photos ?? []).filter(
        (photo) => !form.photos.includes(photo)
      );
      const paths = removed
        .map(storagePath)
        .filter((path): path is string => Boolean(path));
      if (paths.length > 0) {
        await supabase.storage.from("productos").remove(paths);
      }
    } else {
      const { error } = await supabase.from("products").insert(payload);

      if (error) {
        setError(error.message);
        setSaving(false);
        return;
      }
    }

    router.push("/admin/productos");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="brand" className={labelClass}>
            Marca *
          </label>
          <select
            id="brand"
            value={otherBrand ? "__other" : form.brand}
            onChange={(event) => handleBrandChange(event.target.value)}
            className={inputClass}
          >
            <option value="" disabled>
              Selecciona una marca
            </option>
            {brands.map((brand) => (
              <option key={brand.id} value={brand.name.toUpperCase()}>
                {brand.name}
              </option>
            ))}
            <option value="__other">OTRA MARCA…</option>
          </select>
          {otherBrand ? (
            <input
              required
              value={customBrand}
              onChange={(event) => setCustomBrand(event.target.value)}
              placeholder="Escribe la marca"
              className={`${inputClass} mt-2`}
            />
          ) : null}
          <Link
            href="/admin/marcas"
            className="mt-2 inline-block text-[10px] uppercase tracking-[0.14em] text-[#5FE8FF] hover:text-white"
          >
            Gestionar marcas →
          </Link>
        </div>
        <div>
          <label htmlFor="model" className={labelClass}>
            Modelo *
          </label>
          <input
            id="model"
            required
            value={form.model}
            onChange={update("model")}
            placeholder="iPhone 15 Pro"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="storage" className={labelClass}>
            Almacenamiento
          </label>
          <input
            id="storage"
            value={form.storage}
            onChange={update("storage")}
            placeholder="256 GB"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="color" className={labelClass}>
            Color
          </label>
          <input
            id="color"
            value={form.color}
            onChange={update("color")}
            placeholder="Titanio natural"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="category" className={labelClass}>
            Categoría
          </label>
          <select
            id="category"
            value={form.category_id}
            onChange={update("category_id")}
            className={inputClass}
          >
            <option value="">SIN CATEGORÍA</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name.toUpperCase()}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="condition" className={labelClass}>
            Condición
          </label>
          <select
            id="condition"
            value={form.condition}
            onChange={update("condition")}
            className={inputClass}
          >
            <option value="nuevo">Nuevo</option>
            <option value="usado">Usado certificado</option>
          </select>
        </div>
        <div>
          <label htmlFor="grade" className={labelClass}>
            Clase física
          </label>
          <select
            id="grade"
            value={form.grade}
            onChange={update("grade")}
            className={inputClass}
          >
            <option value="A">Clase A · mejor estado</option>
            <option value="B">Clase B · detalles leves</option>
            <option value="C">Clase C · detalles notables</option>
          </select>
          <p className="mt-2 text-[10px] leading-relaxed text-white/30">
            A: impecable · B: detalles leves · C: detalles notables y mejor
            precio.
          </p>
        </div>
        <div>
          <label htmlFor="battery" className={labelClass}>
            Batería (%)
          </label>
          <input
            id="battery"
            type="number"
            min={0}
            max={100}
            value={form.battery}
            onChange={update("battery")}
            placeholder="100"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="imei" className={labelClass}>
            IMEI 1
          </label>
          <input
            id="imei"
            inputMode="numeric"
            maxLength={15}
            value={form.imei}
            onChange={update("imei")}
            placeholder="15 dígitos"
            className={`${inputClass} font-mono tracking-wider`}
          />
        </div>
        <div>
          <label htmlFor="imei2" className={labelClass}>
            IMEI 2 (opcional)
          </label>
          <input
            id="imei2"
            inputMode="numeric"
            maxLength={15}
            value={form.imei2}
            onChange={update("imei2")}
            placeholder="15 dígitos"
            className={`${inputClass} font-mono tracking-wider`}
          />
          <p className="mt-2 text-[10px] leading-relaxed text-white/30">
            Hasta 2 IMEI por equipo (dual SIM).
          </p>
        </div>
        <div>
          <label htmlFor="price" className={labelClass}>
            Precio (USD) *
          </label>
          <input
            id="price"
            type="number"
            min={0}
            step="0.01"
            required
            value={form.price}
            onChange={update("price")}
            placeholder="0.00"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="stock" className={labelClass}>
            Cantidad en inventario *
          </label>
          <input
            id="stock"
            type="number"
            min={0}
            step="1"
            required
            disabled={uniqueDevice}
            value={uniqueDevice ? "1" : form.stock}
            onChange={update("stock")}
            placeholder="1"
            className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-50`}
          />
          <p className="mt-2 text-[10px] leading-relaxed text-white/30">
            {uniqueDevice
              ? "Equipo único por IMEI: se controla de una unidad a la vez."
              : "Usa la cantidad real para cargadores, audífonos y accesorios."}
          </p>
        </div>
        <div>
          <label htmlFor="status" className={labelClass}>
            Estado
          </label>
          <select
            id="status"
            value={form.status}
            onChange={update("status")}
            className={inputClass}
          >
            <option value="disponible">Disponible</option>
            <option value="reservado">Reservado</option>
            <option value="vendido">Vendido</option>
            <option value="garantia">En garantía</option>
          </select>
          <p className="mt-2 text-[10px] leading-relaxed text-white/30">
            Si marcas vendido, el stock queda en 0 y se guarda el movimiento.
            Para vender solo algunas unidades usa Ventas.
          </p>
        </div>
      </div>

      <ProductPhotos
        photos={form.photos}
        onChange={(photos) => setForm((prev) => ({ ...prev, photos }))}
      />

      <div>
        <p className={labelClass}>Verificaciones del equipo</p>
        <div className="check-grid">
          <label className="check-card">
            <input
              id="face_id"
              type="checkbox"
              checked={form.faceId}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, faceId: event.target.checked }))
              }
            />
            <span className="check-copy">
              <b>Face ID</b>
              <span>Reconocimiento facial probado</span>
            </span>
          </label>
          <label className="check-card">
            <input
              id="true_tone"
              type="checkbox"
              checked={form.trueTone}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, trueTone: event.target.checked }))
              }
            />
            <span className="check-copy">
              <b>True Tone</b>
              <span>Pantalla original y calibrada</span>
            </span>
          </label>
        </div>
      </div>

      <div>
        <label htmlFor="notes" className={labelClass}>
          Notas
        </label>
        <textarea
          id="notes"
          rows={3}
          value={form.notes}
          onChange={update("notes")}
          placeholder="Detalles del equipo, accesorios incluidos, observaciones…"
          className={inputClass}
        />
      </div>

      {error ? (
        <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-[#5FE8FF] px-6 py-3 text-sm font-semibold text-black transition hover:bg-[#8df0ff] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving
            ? "Guardando…"
            : product
              ? "Guardar cambios"
              : "Guardar producto"}
        </button>
        <Link
          href="/admin/productos"
          className="rounded-xl border border-white/10 px-6 py-3 text-sm text-white/60 transition hover:border-white/25"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}
