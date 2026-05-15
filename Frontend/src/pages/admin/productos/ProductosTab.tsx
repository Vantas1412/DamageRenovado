// src/pages/admin/productos/ProductosTab.tsx
import { useState, useRef, useCallback, useEffect } from "react";
import type { Imagen, Categoria, Subcategoria, ProductoWithImagenes } from "../../../types/types";
import { apiService } from "../../../services/apiService";
import {
  useToast, ToastContainer, ConfirmDialog, EmptyState, Pagination, SearchBar, SkeletonList,
} from "../../../components/ui";

import { PAGE_SIZE, getSrc, getPrincipalId, type ToastFn } from "./utils";
import { S } from "./index";
import { IconPlus, IconStar, IconImageLg, IconImage, IconEdit, IconTrash } from "./IndexIcons";
import { SelectEl } from "./Primitives";
import { ImageManager } from "./Imagemanager";
import { ProductoFormPage } from "./ProductoFormPage";

/* ─── Helpers ──────────────────────────────────────────────── */

function cardImg(prod: ProductoWithImagenes): Imagen | undefined {
  const imgs = prod.imagenes ?? [];
  if (!imgs.length) return undefined;
  const pid = getPrincipalId(prod);
  if (pid) { const p = imgs.find(i => i.id === pid); if (p) return p; }
  return imgs[0];
}

function getPreciosInfo(prod: ProductoWithImagenes) {
  const items: { tipo: string; valor: number }[] = [];
  if (prod.precio_unidad !== null && prod.precio_unidad !== undefined)
    items.push({ tipo: "Unidad", valor: prod.precio_unidad });
  if (prod.precio_docena !== null && prod.precio_docena !== undefined)
    items.push({ tipo: "Docena", valor: prod.precio_docena });
  if (prod.precio_cien !== null && prod.precio_cien !== undefined)
    items.push({ tipo: "Cien", valor: prod.precio_cien });
  const minVal = items.length > 0 ? Math.min(...items.map(i => i.valor)) : null;
  return { items, minVal };
}

/* ─── ProductoCard ─────────────────────────────────────────── */
function ProductoCard({
  prod,
  catNombre,
  subcatNombre,
  onImages,
  onEdit,
  onDelete,
}: {
  prod: ProductoWithImagenes;
  catNombre: string;
  subcatNombre?: string;
  onImages: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const img     = cardImg(prod);
  const imgs    = prod.imagenes?.length ?? 0;
  const hasPrin = getPrincipalId(prod) !== null;
  const { items: precios, minVal } = getPreciosInfo(prod);

  return (
    <div
      className="group grid overflow-hidden rounded-sm border border-[var(--damage-border)] bg-[var(--damage-carbon)] transition-colors duration-150 hover:border-[var(--damage-border-md)]"
      style={{ gridTemplateColumns: "56px minmax(0,1fr) auto" }}
    >
      {/* ── Thumbnail ── */}
      <div
        onClick={onImages}
        className="relative cursor-pointer border-r border-[var(--damage-border)] bg-[rgba(201,169,110,0.04)]"
        style={{ width: 56, height: 56, minWidth: 56 }}
      >
        {img ? (
          <img
            src={getSrc(img)} alt=""
            className="h-full w-full object-cover"
            onError={e => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[rgba(201,169,110,0.2)]">
            <IconImageLg />
          </div>
        )}
        {hasPrin && (
          <span className="absolute left-1 top-1 text-[var(--damage-sand)]"><IconStar /></span>
        )}
        {imgs > 1 && (
          <span className="absolute bottom-1 right-1 rounded-sm bg-black/75 px-1 font-['Bebas_Neue'] text-[10px] tracking-[0.06em] text-[var(--damage-sand)]">
            +{imgs - 1}
          </span>
        )}
        {imgs === 0 && (
          <div className="absolute bottom-0 left-0 right-0 bg-[rgba(192,80,74,0.85)] py-0.5 text-center font-['Barlow'] text-[8px] font-bold uppercase tracking-[0.12em] text-white">
            Sin foto
          </div>
        )}
      </div>

      {/* ── Info ── */}
      <div className="flex min-w-0 flex-col justify-center gap-1 px-2 py-2 overflow-hidden">
        {/* Categoría + Subcategoría */}
        <div className="flex flex-wrap items-center gap-1">
          <span className="inline-flex self-start rounded-sm border border-[rgba(201,169,110,0.22)] bg-[rgba(201,169,110,0.10)] px-1.5 py-0.5 font-['Barlow'] text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--damage-sand)]">
            {/* FIX: catNombre ya llega como string desde el padre — nunca es objeto */}
            {catNombre || `Cat #${prod.categoria_id}`}
          </span>
          {subcatNombre && (
            <span className="inline-flex self-start rounded-sm border border-[rgba(201,169,110,0.12)] bg-[rgba(201,169,110,0.05)] px-1.5 py-0.5 font-['Barlow'] text-[9px] font-semibold uppercase tracking-[0.08em] text-[var(--damage-sand-dk)]">
              {subcatNombre}
            </span>
          )}
        </div>

        {/* Descripción — FIX: String() evita crash si la API devuelve un valor inesperado */}
        <p className="m-0 overflow-hidden text-ellipsis whitespace-nowrap font-['Bebas_Neue'] text-[15px] tracking-[0.06em] text-[var(--damage-cream)] sm:text-[16px]">
          {String(prod.descripcion ?? "")}
        </p>

        {/* Meta */}
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 font-['Barlow'] text-[10px] text-[var(--text-faint)] sm:text-[11px]">
          {precios.length > 0 ? (
            <div className="flex flex-wrap gap-x-2">
              {precios.map((p, i) => {
                const isMin = p.valor === minVal;
                return (
                  <span key={i} style={{
                    fontWeight: isMin ? 700 : 400,
                    color: isMin ? "var(--damage-sand)" : "var(--text-muted)",
                    whiteSpace: "nowrap",
                  }}>
                    <span style={{ opacity: 0.65, fontSize: 9, marginRight: 2 }}>{p.tipo}:</span>
                    Bs. {p.valor.toFixed(2)}
                  </span>
                );
              })}
            </div>
          ) : (
            <span className="italic" style={{ color: "var(--text-muted)" }}>Sin precio</span>
          )}
          <span className="whitespace-nowrap">
            <span className="mx-1 opacity-40">·</span>
            {imgs} foto{imgs !== 1 ? "s" : ""}
          </span>
          <span className="whitespace-nowrap opacity-50">
            <span className="mx-1 opacity-40">·</span>
            #{prod.id}
          </span>
        </div>
      </div>

      {/* ── Actions ── */}
      <div className="flex shrink-0 flex-col items-center justify-center gap-1 px-1.5 sm:flex-row sm:gap-1.5 sm:px-2">
        <div className="relative">
          <button title="Imágenes" onClick={onImages} style={S.iconBtn}>
            <IconImage />
          </button>
          {imgs > 0 && (
            <span className="pointer-events-none absolute -right-1 -top-1 flex min-w-[14px] items-center justify-center rounded-sm bg-[var(--damage-sand)] px-0.5 font-['Bebas_Neue'] text-[10px] leading-[14px] text-[var(--damage-black)]">
              {imgs}
            </span>
          )}
        </div>
        <button title="Editar" onClick={onEdit} style={S.iconBtn}>
          <IconEdit />
        </button>
        <button
          title="Eliminar"
          onClick={onDelete}
          style={{ ...S.iconBtn, background: "rgba(192,80,74,0.08)", borderColor: "rgba(192,80,74,0.2)", color: "#c0504a" }}
        >
          <IconTrash />
        </button>
      </div>
    </div>
  );
}

/* ─── Tab header ─────────────────────────────────────────── */
function TabHeader({
  count, query, categorias, subcategorias, filterCatId, filterSubcatId,
  onFilterCat, onFilterSubcat, onNew,
}: {
  count: number;
  query: string;
  categorias: Categoria[];
  subcategorias: Subcategoria[];
  filterCatId: string;
  filterSubcatId: string;
  onFilterCat: (v: string) => void;
  onFilterSubcat: (v: string) => void;
  onNew: () => void;
}) {
  const subcatsFiltradas = filterCatId
    ? subcategorias.filter(s => s.categoria_id === Number(filterCatId))
    : [];

  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 24, letterSpacing: "0.08em", color: "var(--text-main)", margin: 0, lineHeight: 1 }}>
          Productos
        </h2>
        <p style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "var(--text-faint)", marginTop: 6 }}>
          {query
            ? `${count} resultado${count !== 1 ? "s" : ""} para "${query}"`
            : `${count} producto${count !== 1 ? "s" : ""}`
          }
        </p>
      </div>

      <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
        {categorias.length > 0 && (
          <SelectEl
            value={filterCatId}
            onChange={e => onFilterCat(e.target.value)}
            className="flex-1 sm:flex-none"
            style={{ padding: "8px 12px", fontSize: 11, minWidth: 0, maxWidth: "100%" }}
          >
            <option value="">Todas las categorías</option>
            {categorias.map(c => <option key={c.id} value={String(c.id)}>{c.nombre}</option>)}
          </SelectEl>
        )}

        {filterCatId && subcatsFiltradas.length > 0 && (
          <SelectEl
            value={filterSubcatId}
            onChange={e => onFilterSubcat(e.target.value)}
            className="flex-1 sm:flex-none"
            style={{ padding: "8px 12px", fontSize: 11, minWidth: 0, maxWidth: "100%" }}
          >
            <option value="">Todas las subcategorías</option>
            {subcatsFiltradas.map(s => <option key={s.id} value={String(s.id)}>{s.nombre}</option>)}
          </SelectEl>
        )}

        <button
          className="flex-1 sm:flex-none"
          style={S.btnPrimary}
          onClick={onNew}
        >
          <IconPlus /> Nuevo
        </button>
      </div>
    </div>
  );
}

/* ════ PRODUCTOS TAB ════════════════════════════════════════ */
export default function ProductosTab({
  onStatsChange,
}: {
  onStatsChange?: (n: number, cats: number) => void;
}) {
  const { toasts, push: toast } = useToast();
  const [productos, setProductos]         = useState<ProductoWithImagenes[]>([]);
  const [categorias, setCategorias]       = useState<Categoria[]>([]);
  const [subcategorias, setSubcategorias] = useState<Subcategoria[]>([]);
  const [loading, setLoading]             = useState(false);
  const [loaded, setLoaded]               = useState(false);
  const [query, setQuery]                 = useState("");
  const [searching, setSearching]         = useState(false);
  const [results, setResults]             = useState<ProductoWithImagenes[] | null>(null);
  const [page, setPage]                   = useState(1);
  const [filterCatId, setFilterCatId]     = useState("");
  const [filterSubcatId, setFilterSubcatId] = useState("");

  const [showForm, setShowForm]     = useState<"new" | ProductoWithImagenes | null>(null);
  const [imgProd, setImgProd]       = useState<ProductoWithImagenes | null>(null);
  const [confirmDel, setConfirmDel] = useState<{ id: number; desc: string } | null>(null);
  const [deleting, setDeleting]     = useState(false);

  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [data, cats, subs] = await Promise.all([
        apiService.getProductos(),
        apiService.getCategorias(),
        apiService.getSubcategorias(),
      ]);
      setProductos(data);
      setCategorias(cats);
      setSubcategorias(subs);
      setLoaded(true);
      onStatsChange?.(data.length, cats.length);
    } catch {
      toast("Error al cargar productos", "err");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (debounce.current) clearTimeout(debounce.current);
    if (!query.trim()) { setResults(null); setPage(1); return; }
    setSearching(true);
    debounce.current = setTimeout(async () => {
      try {
        const data = await apiService.buscarProductos(query.trim());
        setResults(Array.isArray(data) ? data : []);
        setPage(1);
      } catch {
        toast("Error en la búsqueda", "err");
      } finally {
        setSearching(false);
      }
    }, 380);
  }, [query]);

  const handleDelete = async () => {
    if (!confirmDel) return;
    setDeleting(true);
    try {
      await apiService.deleteProducto(confirmDel.id);
      const remove = (prev: ProductoWithImagenes[]) => prev.filter(p => p.id !== confirmDel.id);
      setProductos(remove);
      setResults(r => r ? remove(r) : null);
      toast("Producto eliminado");
      setConfirmDel(null);
    } catch (err) {
      toast((err as Error).message, "err");
    } finally {
      setDeleting(false);
    }
  };

  const handleCreated = (p: ProductoWithImagenes) => {
    setProductos(prev => [p, ...prev]);
    setPage(1);
    onStatsChange?.(productos.length + 1, categorias.length);
  };

  const handleSaved = (u: ProductoWithImagenes) => {
    const upd = (prev: ProductoWithImagenes[]) => prev.map(p => p.id === u.id ? u : p);
    setProductos(upd);
    setResults(r => r ? upd(r) : null);
  };

  const handleImgRefresh = (u: ProductoWithImagenes) => {
    handleSaved(u);
    setImgProd(u);
  };

  /* ─── Filtrado ─────────────────────────────────────────── */
  const baseList = results ?? productos;
  const filtered = baseList
    .filter(p => !filterCatId || p.categoria_id === Number(filterCatId))
    .filter(p => !filterSubcatId || p.subcategoria_id === Number(filterSubcatId));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // FIX: String() forzado — si .nombre llegara como objeto por error de la API,
  // String() lo convierte a "[object Object]" en lugar de crashear React.
  const catNombre    = (id: number): string =>
    String(categorias.find(c => c.id === id)?.nombre ?? "");
  const subcatNombre = (id: number | null): string =>
    id ? String(subcategorias.find(s => s.id === id)?.nombre ?? "") : "";

  const handleFilterCat = (v: string) => {
    setFilterCatId(v);
    setFilterSubcatId("");
    setPage(1);
  };

  return (
    <div>
      <style>{`@keyframes dmg-spin { to { transform: rotate(360deg); } }`}</style>
      <ToastContainer toasts={toasts} />

      {/* Formulario inline */}
      {showForm && (
        <ProductoFormPage
          producto={showForm === "new" ? undefined : showForm}
          categorias={categorias}
          subcategorias={subcategorias}
          toast={toast as ToastFn}
          onClose={() => setShowForm(null)}
          onSaved={showForm === "new" ? handleCreated : handleSaved}
        />
      )}

      {!showForm && (
        <>
          {imgProd && (
            <ImageManager
              producto={imgProd}
              toast={toast as ToastFn}
              onClose={() => setImgProd(null)}
              onRefresh={handleImgRefresh}
            />
          )}
          {confirmDel && (
            <ConfirmDialog
              mensaje={`¿Eliminar "${confirmDel.desc}" y todas sus imágenes? Esta acción no se puede deshacer.`}
              onConfirm={handleDelete}
              onCancel={() => setConfirmDel(null)}
              loading={deleting}
            />
          )}

          <TabHeader
            count={filtered.length}
            query={query}
            categorias={categorias}
            subcategorias={subcategorias}
            filterCatId={filterCatId}
            filterSubcatId={filterSubcatId}
            onFilterCat={handleFilterCat}
            onFilterSubcat={v => { setFilterSubcatId(v); setPage(1); }}
            onNew={() => setShowForm("new")}
          />

          <SearchBar
            value={query}
            onChange={v => { setQuery(v); setPage(1); }}
            placeholder="Buscar por descripción…"
            loading={searching}
          />

          {loading ? (
            <SkeletonList count={5} height={64} />
          ) : (
            <>
              <div className="mb-4 flex flex-col gap-1 min-w-0">
                {paginated.map(prod => (
                  <ProductoCard
                    key={prod.id}
                    prod={prod}
                    catNombre={catNombre(prod.categoria_id)}
                    subcatNombre={prod.subcategoria_id ? subcatNombre(prod.subcategoria_id) : undefined}
                    onImages={() => setImgProd(prod)}
                    onEdit={() => setShowForm(prod)}
                    onDelete={() => setConfirmDel({ id: prod.id, desc: String(prod.descripcion ?? "") })}
                  />
                ))}
              </div>
              {loaded && filtered.length === 0 && !loading && (
                <EmptyState
                  title={query ? `Sin resultados para "${query}"` : "No hay productos aún"}
                  action={!query ? "Agregar primero" : undefined}
                  onAction={() => setShowForm("new")}
                />
              )}
            </>
          )}

          <Pagination page={page} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />
        </>
      )}
    </div>
  );
}
