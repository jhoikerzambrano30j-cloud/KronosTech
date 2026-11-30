"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

type Option = { value: string; label: string };

type Selected = {
  modelo: string;
  almacenamiento: string;
  bateria: string;
  clase: string;
};

const batteryOptions: Option[] = [
  { value: "70", label: "70% o más" },
  { value: "80", label: "80% o más" },
  { value: "90", label: "90% o más" },
];

const classOptions: Option[] = [
  { value: "A", label: "Clase A · mejor estado" },
  { value: "B", label: "Clase B · detalles leves" },
  { value: "C", label: "Clase C · detalles notables" },
];

export default function CatalogFilters({
  models,
  storages,
  selected,
  query,
  category,
}: {
  models: Option[];
  storages: Option[];
  selected: Selected;
  query: string;
  category: string;
}) {
  const router = useRouter();
  const restoreScroll = useRef<number | null>(null);

  function navigate(next: Selected) {
    const params = new URLSearchParams();
    if (category) params.set("categoria", category);
    if (query) params.set("q", query);
    if (next.modelo) params.set("modelo", next.modelo);
    if (next.almacenamiento) params.set("almacenamiento", next.almacenamiento);
    if (next.bateria) params.set("bateria", next.bateria);
    if (next.clase) params.set("clase", next.clase);
    const search = params.toString();
    restoreScroll.current = window.scrollY;
    router.push(search ? `/catalogo?${search}` : "/catalogo", { scroll: false });
  }

  useEffect(() => {
    if (restoreScroll.current === null) return;
    const y = restoreScroll.current;
    restoreScroll.current = null;
    let cancelled = false;
    const apply = () => {
      if (!cancelled) window.scrollTo(0, y);
    };
    const frame = requestAnimationFrame(() => {
      apply();
      window.setTimeout(apply, 80);
      window.setTimeout(apply, 220);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [
    selected.modelo,
    selected.almacenamiento,
    selected.bateria,
    selected.clase,
    query,
    category,
  ]);

  const active =
    Number(Boolean(selected.modelo)) +
    Number(Boolean(selected.almacenamiento)) +
    Number(Boolean(selected.bateria)) +
    Number(Boolean(selected.clase));

  return (
    <div className="filter-panel">
      <div className="filter-head">
        <span className="filter-title">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          >
            <path d="M4 6h16M7 12h10M10 18h4" />
          </svg>
          Filtrar iPhone
        </span>
        <span className="filter-head-right">
          {active > 0 ? (
            <>
              <span className="filter-active">
                {active} filtro{active === 1 ? "" : "s"} activo
                {active === 1 ? "" : "s"}
              </span>
              <button
                type="button"
                onClick={() =>
                  navigate({
                    modelo: "",
                    almacenamiento: "",
                    bateria: "",
                    clase: "",
                  })
                }
                className="filter-clear"
              >
                Limpiar
              </button>
            </>
          ) : (
            <span className="filter-active">Solo iPhone 11 en adelante</span>
          )}
        </span>
      </div>

      <div className="filter-grid">
        <label className="filter-field">
          <span>Modelo</span>
          <select
            value={selected.modelo}
            onChange={(event) =>
              navigate({ ...selected, modelo: event.target.value })
            }
            className="filter-select"
            disabled={models.length === 0}
          >
            <option value="">
              {models.length === 0 ? "Sin stock disponible" : "Todos los modelos"}
            </option>
            {models.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="filter-field">
          <span>Almacenamiento</span>
          <select
            value={selected.almacenamiento}
            onChange={(event) =>
              navigate({ ...selected, almacenamiento: event.target.value })
            }
            className="filter-select"
            disabled={storages.length === 0}
          >
            <option value="">
              {storages.length === 0 ? "Sin stock disponible" : "Cualquier capacidad"}
            </option>
            {storages.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="filter-field">
          <span>Batería</span>
          <select
            value={selected.bateria}
            onChange={(event) =>
              navigate({ ...selected, bateria: event.target.value })
            }
            className="filter-select"
          >
            <option value="">Cualquier batería</option>
            {batteryOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="filter-field">
          <span>Clase física</span>
          <select
            value={selected.clase}
            onChange={(event) =>
              navigate({ ...selected, clase: event.target.value })
            }
            className="filter-select"
          >
            <option value="">Todas las clases</option>
            {classOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="filter-note">
        <b>Clase A:</b> impecable · <b>Clase B:</b> detalles leves ·{" "}
        <b>Clase C:</b> detalles notables y mejor precio.
      </p>
    </div>
  );
}
