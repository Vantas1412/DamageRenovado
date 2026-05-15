/* ─── Productos.tsx ─────────────────────────────────────────────
   Navegación por árbol: Categoría → Subcategorías
   Sidebar colapsable + tabs anidados en desktop
   Mobile: acordeón de categorías con chips de subcategoría
──────────────────────────────────────────────────────────────── */
import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { apiService } from "../../services/apiService";
import type { ProductoWithImagenes } from "../../types/types";
import ImageModal      from "./ImageModal";
import { Ico }         from "./icons";
import { CatIcon }     from "./catIcons";
import { SkeletonCard }    from "./SkeletonCard";
import { ProductCard }     from "./ProductCard";
import { Pagination }      from "./Pagination";

const PAGE_SIZE = 12;

/* ── Tipos internos ── */
interface CategoryTree {
  name: string;
  subcategories: string[];   // subcategorías únicas bajo esta categoría
  count: number;             // total de productos
}

/* ── Helpers ──────────────────────────────────────────────────── */

function getCategoryName(p: ProductoWithImagenes): string {
  if (typeof p.categoria === "object" && p.categoria?.nombre) {
    return p.categoria.nombre;
  }
  return (p as any).categoria ?? "Sin categoría";
}

function getSubcategoryName(p: ProductoWithImagenes): string {
  if (typeof p.subcategoria === "object" && p.subcategoria?.nombre) {
    return p.subcategoria.nombre;
  }
  return (p as any).subcategoria ?? "";
}

function getMinPrice(p: ProductoWithImagenes): number | null {
  const prices = [p.precio_unidad, p.precio_docena, p.precio_cien].filter(
    (v): v is number => v !== null && v !== undefined
  );
  return prices.length > 0 ? Math.min(...prices) : null;
}

/* ── SidebarCta ── */
function SidebarCta({ onNavigate }: { onNavigate: (p: string) => void }) {
  return (
    <div className="relative overflow-hidden border border-[var(--damage-border-md)] bg-[var(--damage-carbon)] p-4">
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-[var(--damage-sand)]" />
      <p className="font-['Bebas_Neue'] text-[16px] tracking-[0.1em] text-[var(--text-main)] mb-[6px]">
        ¿Algo especial?
      </p>
      <p className="text-[11px] leading-relaxed text-[var(--text-muted)] mb-[14px]">
        Personalizamos con tu logo, foto o diseño. Consultanos sin compromiso.
      </p>
      <button
        onClick={() => onNavigate("/contacto")}
        className="flex items-center justify-center gap-[6px] w-full py-[9px] px-[18px] rounded-sm border-none cursor-pointer font-['Bebas_Neue'] text-[13px] tracking-[0.1em] bg-[var(--damage-sand)] text-[var(--damage-black)] hover:bg-[var(--damage-sand-lt)] transition-colors duration-200"
      >
        Hablar con nosotros <Ico.Arrow />
      </button>
    </div>
  );
}

/* ── CategoryTree Sidebar (desktop) ─────────────────────────── */
interface TreeSidebarProps {
  tree: CategoryTree[];
  activeCategory: string;
  activeSubcategory: string;
  onSelectCategory: (cat: string) => void;
  onSelectSubcategory: (cat: string, sub: string) => void;
}

function TreeSidebar({
  tree,
  activeCategory,
  activeSubcategory,
  onSelectCategory,
  onSelectSubcategory,
}: TreeSidebarProps) {
  // Ahora no hay estado "expanded": las subcategorías siempre se muestran
  const isCatActive = (cat: string) =>
    activeCategory === cat && !activeSubcategory;

  return (
    <aside className="hidden lg:flex flex-col gap-3 sticky top-[88px] self-start">
      <span className="block font-['Barlow'] text-[9px] font-bold tracking-[0.2em] uppercase text-[var(--damage-sand-dk)]">
        Categorías
      </span>

      <ul className="list-none p-0 m-0">
        {/* Todos */}
        <li>
          <button
            onClick={() => onSelectCategory("Todos")}
            className={[
              "w-full flex items-center justify-between px-[11px] py-[8px] bg-transparent border-none cursor-pointer text-left",
              "font-['Barlow'] text-[11px] font-semibold tracking-[0.06em] uppercase border-l-2 transition-all duration-150",
              activeCategory === "Todos"
                ? "text-[var(--damage-sand)] border-[var(--damage-sand)] bg-[var(--input-bg)]"
                : "text-[var(--text-muted)] border-transparent hover:text-[var(--text-main)] hover:bg-[var(--input-bg)]",
            ].join(" ")}
          >
            <span className="flex items-center gap-[7px]">
              <CatIcon cat="Todos" />
              Todos
            </span>
            <span className="text-[10px] text-[var(--damage-sand-dk)]">
              {tree.reduce((acc, c) => acc + c.count, 0)}
            </span>
          </button>
        </li>

        {/* Cada categoría con sus subcategorías siempre visibles */}
        {tree.map(cat => {
          const hasSubs = cat.subcategories.length > 0;

          return (
            <li key={cat.name}>
              {/* Fila de categoría (sin botón de expandir) */}
              <button
                onClick={() => onSelectCategory(cat.name)}
                className={[
                  "w-full flex items-center justify-between px-[11px] py-[8px] bg-transparent border-none cursor-pointer text-left",
                  "font-['Barlow'] text-[11px] font-semibold tracking-[0.06em] uppercase border-l-2 transition-all duration-150",
                  isCatActive(cat.name) || activeCategory === cat.name
                    ? "text-[var(--damage-sand)] border-[var(--damage-sand)] bg-[var(--input-bg)]"
                    : "text-[var(--text-muted)] border-transparent hover:text-[var(--text-main)] hover:bg-[var(--input-bg)]",
                ].join(" ")}
              >
                <span className="flex items-center gap-[7px]">
                  <CatIcon cat={cat.name} />
                  {cat.name}
                </span>
                <span className="text-[10px] text-[var(--damage-sand-dk)]">
                  {cat.count}
                </span>
              </button>

              {/* Subcategorías siempre visibles */}
              {hasSubs && (
                <ul className="list-none p-0 m-0 border-l-2 border-[var(--damage-border)] ml-[11px]">
                  {cat.subcategories.map(sub => {
                    const isSubActive = activeCategory === cat.name && activeSubcategory === sub;
                    return (
                      <li key={sub}>
                        <button
                          onClick={() => onSelectSubcategory(cat.name, sub)}
                          className={[
                            "w-full flex items-center justify-between pl-[16px] pr-[11px] py-[6px]",
                            "bg-transparent border-none cursor-pointer text-left",
                            "font-['Barlow'] text-[10px] font-medium tracking-[0.04em] uppercase",
                            "border-l-2 -ml-[2px] transition-all duration-150",
                            isSubActive
                              ? "text-[var(--damage-sand)] border-[var(--damage-sand)] bg-[var(--input-bg)]"
                              : "text-[var(--text-muted)] border-transparent hover:text-[var(--text-main)] hover:bg-[var(--input-bg)]",
                          ].join(" ")}
                        >
                          <span className="flex items-center gap-[6px]">
                            <span className="w-[3px] h-[3px] rounded-full bg-current opacity-60 flex-shrink-0" />
                            {sub}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>

      <SidebarCta onNavigate={useNavigate()} />
    </aside>
  );
}

/* ── CategoryAccordion (mobile) ──────────────────────────────── */
interface AccordionProps {
  tree: CategoryTree[];
  activeCategory: string;
  activeSubcategory: string;
  onSelectCategory: (cat: string) => void;
  onSelectSubcategory: (cat: string, sub: string) => void;
}

function CategoryAccordion({
  tree,
  activeCategory,
  activeSubcategory,
  onSelectCategory,
  onSelectSubcategory,
}: AccordionProps) {
  const [open, setOpen] = useState<string | null>(activeCategory !== "Todos" ? activeCategory : null);

  return (
    <div className="lg:hidden border-t border-[var(--damage-border)] overflow-x-auto" style={{ scrollbarWidth: "none" }}>
      {/* Fila de categorías scrolleable */}
      <div className="flex px-5 gap-1 py-[6px]">
        <button
          onClick={() => { onSelectCategory("Todos"); setOpen(null); }}
          className={[
            "flex-shrink-0 inline-flex items-center gap-[5px] px-3 py-[6px] rounded-sm",
            "font-['Barlow'] text-[10px] font-semibold tracking-[0.08em] uppercase whitespace-nowrap",
            "border transition-colors duration-150",
            activeCategory === "Todos"
              ? "bg-[var(--damage-sand)] text-[var(--damage-black)] border-[var(--damage-sand)]"
              : "bg-transparent text-[var(--text-muted)] border-[var(--damage-border-md)] hover:border-[var(--damage-sand)] hover:text-[var(--damage-sand)]",
          ].join(" ")}
        >
          <CatIcon cat="Todos" /> Todos
        </button>
        {tree.map(cat => (
          <button
            key={cat.name}
            onClick={() => {
              const isOpening = open !== cat.name;
              setOpen(isOpening ? cat.name : null);
              onSelectCategory(cat.name);
            }}
            className={[
              "flex-shrink-0 inline-flex items-center gap-[5px] px-3 py-[6px] rounded-sm",
              "font-['Barlow'] text-[10px] font-semibold tracking-[0.08em] uppercase whitespace-nowrap",
              "border transition-colors duration-150",
              activeCategory === cat.name
                ? "bg-[var(--damage-sand)] text-[var(--damage-black)] border-[var(--damage-sand)]"
                : "bg-transparent text-[var(--text-muted)] border-[var(--damage-border-md)] hover:border-[var(--damage-sand)] hover:text-[var(--damage-sand)]",
            ].join(" ")}
          >
            <CatIcon cat={cat.name} /> {cat.name}
          </button>
        ))}
      </div>

      {/* Fila de subcategorías de la categoría abierta */}
      {open && tree.find(c => c.name === open)?.subcategories.length ? (
        <div
          className="flex px-5 gap-1 pb-[8px] overflow-x-auto"
          style={{ scrollbarWidth: "none", borderTop: "1px solid var(--damage-border)" }}
        >
          {tree.find(c => c.name === open)!.subcategories.map(sub => {
            const isActive = activeCategory === open && activeSubcategory === sub;
            return (
              <button
                key={sub}
                onClick={() => onSelectSubcategory(open, sub)}
                className={[
                  "flex-shrink-0 mt-[6px] inline-flex items-center gap-[4px] px-[10px] py-[4px] rounded-sm",
                  "font-['Barlow'] text-[9px] font-semibold tracking-[0.08em] uppercase whitespace-nowrap",
                  "border transition-colors duration-150",
                  isActive
                    ? "bg-[var(--input-bg)] text-[var(--damage-sand)] border-[var(--damage-sand)]"
                    : "bg-transparent text-[var(--text-muted)] border-[var(--damage-border-md)] hover:border-[var(--damage-sand-dk)] hover:text-[var(--text-main)]",
                ].join(" ")}
              >
                <span className="w-[3px] h-[3px] rounded-full bg-current opacity-60" />
                {sub}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

/* ── Desktop category + subcategory tab strip ─────────────────── */
interface TabStripProps {
  tree: CategoryTree[];
  activeCategory: string;
  activeSubcategory: string;
  onSelectCategory: (cat: string) => void;
  onSelectSubcategory: (cat: string, sub: string) => void;
}

function TabStrip({
  tree,
  activeCategory,
  activeSubcategory,
  onSelectCategory,
  onSelectSubcategory,
}: TabStripProps) {
  const activeCat = tree.find(c => c.name === activeCategory);

  return (
    <div className="hidden md:block border-t border-[var(--damage-border)]">
      {/* Fila 1: categorías */}
      <div
        className="px-5 flex overflow-x-auto"
        style={{ scrollbarWidth: "none" }}
      >
        {/* Todos */}
        <button
          onClick={() => onSelectCategory("Todos")}
          className={[
            "inline-flex items-center gap-[6px] px-4 py-[11px] bg-transparent border-none cursor-pointer",
            "font-['Barlow'] text-[11px] font-semibold tracking-[0.1em] uppercase whitespace-nowrap",
            "border-b-2 transition-all duration-200",
            activeCategory === "Todos"
              ? "text-[var(--damage-sand)] border-[var(--damage-sand)]"
              : "text-[var(--text-muted)] border-transparent hover:text-[var(--damage-sand)]",
          ].join(" ")}
        >
          <CatIcon cat="Todos" /> Todos
          <span className={[
            "text-[9px] px-[5px] py-[1px] rounded-sm",
            activeCategory === "Todos"
              ? "bg-[var(--border)] text-[var(--damage-sand)]"
              : "bg-[var(--input-bg)] text-[var(--damage-sand-dk)]",
          ].join(" ")}>
            {tree.reduce((acc, c) => acc + c.count, 0)}
          </span>
        </button>

        {tree.map(cat => (
          <button
            key={cat.name}
            onClick={() => onSelectCategory(cat.name)}
            className={[
              "inline-flex items-center gap-[6px] px-4 py-[11px] bg-transparent border-none cursor-pointer",
              "font-['Barlow'] text-[11px] font-semibold tracking-[0.1em] uppercase whitespace-nowrap",
              "border-b-2 transition-all duration-200",
              activeCategory === cat.name
                ? "text-[var(--damage-sand)] border-[var(--damage-sand)]"
                : "text-[var(--text-muted)] border-transparent hover:text-[var(--damage-sand)]",
            ].join(" ")}
          >
            <CatIcon cat={cat.name} />
            {cat.name}
            <span className={[
              "text-[9px] px-[5px] py-[1px] rounded-sm",
              activeCategory === cat.name
                ? "bg-[var(--border)] text-[var(--damage-sand)]"
                : "bg-[var(--input-bg)] text-[var(--damage-sand-dk)]",
            ].join(" ")}>
              {cat.count}
            </span>
          </button>
        ))}
      </div>

      {/* Fila 2: subcategorías (solo si la categoría activa tiene subs) */}
      {activeCat && activeCat.subcategories.length > 0 && (
        <div
          className="px-5 flex overflow-x-auto gap-[2px] py-[6px]"
          style={{
            scrollbarWidth: "none",
            background: "var(--damage-carbon)",
            borderTop: "1px solid var(--damage-border)",
          }}
        >
          {/* "Todo" de la categoría */}
          <button
            onClick={() => onSelectSubcategory(activeCategory, "")}
            className={[
              "inline-flex items-center gap-[4px] px-[10px] py-[4px] rounded-sm",
              "font-['Barlow'] text-[9px] font-semibold tracking-[0.08em] uppercase whitespace-nowrap",
              "border transition-colors duration-150",
              !activeSubcategory
                ? "bg-[var(--input-bg)] text-[var(--damage-sand)] border-[var(--damage-sand)]"
                : "bg-transparent text-[var(--text-muted)] border-[var(--damage-border-md)] hover:border-[var(--damage-sand-dk)] hover:text-[var(--text-main)]",
            ].join(" ")}
          >
            Todo en {activeCategory}
          </button>
          {activeCat.subcategories.map(sub => {
            const isActive = activeSubcategory === sub;
            return (
              <button
                key={sub}
                onClick={() => onSelectSubcategory(activeCategory, sub)}
                className={[
                  "inline-flex items-center gap-[4px] px-[10px] py-[4px] rounded-sm",
                  "font-['Barlow'] text-[9px] font-semibold tracking-[0.08em] uppercase whitespace-nowrap",
                  "border transition-colors duration-150",
                  isActive
                    ? "bg-[var(--input-bg)] text-[var(--damage-sand)] border-[var(--damage-sand)]"
                    : "bg-transparent text-[var(--text-muted)] border-[var(--damage-border-md)] hover:border-[var(--damage-sand-dk)] hover:text-[var(--text-main)]",
                ].join(" ")}
              >
                <span className="w-[3px] h-[3px] rounded-full bg-current opacity-60" />
                {sub}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════ */
export default function Productos() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const catFromUrl  = searchParams.get("cat") ?? "Todos";
  const subFromUrl  = searchParams.get("sub") ?? "";
  const queryFromUrl = searchParams.get("q") ?? "";

  const [products,       setProducts]       = useState<ProductoWithImagenes[]>([]);
  const [loading,        setLoading]        = useState(true);
  const [error,          setError]          = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState(catFromUrl);
  const [activeSubcategory, setActiveSubcategory] = useState(subFromUrl);
  const [sort,           setSort]           = useState<"default" | "az" | "price">("default");
  const [viewMode,       setViewMode]       = useState<"grid" | "list">("grid");
  const [modalProduct,   setModalProduct]   = useState<ProductoWithImagenes | null>(null);
  const [searchQuery,    setSearchQuery]    = useState(queryFromUrl);
  const [searching,      setSearching]      = useState(false);
  const [searchResults,  setSearchResults]  = useState<ProductoWithImagenes[] | null>(null);
  const [currentPage,    setCurrentPage]    = useState(1);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ── Carga inicial ── */
  const loadProducts = async () => {
    try {
      setLoading(true); setError(null);
      setProducts(await apiService.getProductos());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cargar productos");
    } finally { setLoading(false); }
  };
  useEffect(() => { loadProducts(); }, []);

  /* ── Búsqueda con debounce ── */
  useEffect(() => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    const q = searchQuery.trim();
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      q ? next.set("q", q) : next.delete("q");
      return next;
    }, { replace: true });
    if (!q) { setSearchResults(null); setSearching(false); return; }
    setSearching(true);
    searchTimeout.current = setTimeout(async () => {
      try   { setSearchResults(await apiService.buscarProductos(q)); }
      catch { setSearchResults([]); }
      finally { setSearching(false); }
    }, 400);
    return () => { if (searchTimeout.current) clearTimeout(searchTimeout.current); };
  }, [searchQuery]);

  /* ── Árbol de categorías ── */
  const categoryTree = useMemo((): CategoryTree[] => {
    const map = new Map<string, { subs: Set<string>; count: number }>();
    for (const p of products) {
      const cat = getCategoryName(p);
      const sub = getSubcategoryName(p);
      if (!map.has(cat)) map.set(cat, { subs: new Set(), count: 0 });
      const entry = map.get(cat)!;
      entry.count++;
      if (sub) entry.subs.add(sub);
    }
    return [...map.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, { subs, count }]) => ({
        name,
        subcategories: [...subs].sort(),
        count,
      }));
  }, [products]);

  /* ── Cambio de categoría ── */
  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    setActiveSubcategory("");
    setCurrentPage(1);
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      cat && cat !== "Todos" ? next.set("cat", cat) : next.delete("cat");
      next.delete("sub");
      return next;
    }, { replace: true });
  };

  /* ── Cambio de subcategoría ── */
  const handleSubcategoryChange = (cat: string, sub: string) => {
    setActiveCategory(cat);
    setActiveSubcategory(sub);
    setCurrentPage(1);
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      next.set("cat", cat);
      sub ? next.set("sub", sub) : next.delete("sub");
      return next;
    }, { replace: true });
  };

  /* ── Filtrado ── */
  const filtered = useMemo(() => {
    const source = searchResults !== null ? searchResults : products;

    let base = source;
    if (searchResults === null) {
      if (activeCategory !== "Todos") {
        base = base.filter(p => getCategoryName(p) === activeCategory);
      }
      if (activeSubcategory) {
        base = base.filter(p => getSubcategoryName(p) === activeSubcategory);
      }
    }

    const sorted = [...base];
    if (sort === "az") {
      sorted.sort((a, b) => a.descripcion.localeCompare(b.descripcion));
    } else if (sort === "price") {
      sorted.sort((a, b) => {
        const pa = getMinPrice(a); const pb = getMinPrice(b);
        if (pa === null && pb === null) return 0;
        if (pa === null) return 1;
        if (pb === null) return -1;
        return pa - pb;
      });
    } else {
      sorted.sort((a, b) => a.id - b.id);
    }
    return sorted;
  }, [products, searchResults, activeCategory, activeSubcategory, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage   = Math.min(currentPage, totalPages);
  const paginated  = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const isSearching = searchQuery.trim().length > 0;

  /* ── Clases compartidas ── */
  const ctrlBase =
    "border border-[var(--damage-border-md)] rounded-sm px-[10px] py-[9px] " +
    "font-['Barlow'] text-[11px] font-semibold tracking-[0.06em] uppercase " +
    "text-[var(--text-main)] bg-[var(--bg-carbon)] outline-none cursor-pointer " +
    "transition-colors duration-200 hover:border-[var(--damage-sand)] appearance-none";

  /* ═══════════════════════════════════════════════════════════════ */
  return (
    <div className="min-h-screen bg-[var(--damage-black)] text-[var(--text-main)]">

      {/* Modal */}
      {modalProduct && (
        <ImageModal
          descripcion={modalProduct.descripcion}
          categoria={getCategoryName(modalProduct)}
          imagenes={modalProduct.imagenes ?? []}
          onClose={() => setModalProduct(null)}
        />
      )}

      {/* ════ HEADER ════════════════════════════════════════════ */}
      <div className="bg-[var(--damage-carbon)] border-b border-[var(--damage-border)] pt-5 transition-colors duration-300">

        {/* Título */}
        <div className="px-5 pb-[14px] flex flex-wrap items-baseline gap-3">
          <span className="px-[10px] py-[3px] font-['Barlow'] text-[9px] font-semibold tracking-[0.18em] uppercase text-[var(--damage-sand)] bg-[var(--input-bg)] border border-[var(--damage-border-md)] rounded-sm">
            Catálogo 2025
          </span>
          <h1 className="font-['Bebas_Neue'] text-[clamp(22px,3.5vw,34px)] tracking-[0.06em] leading-none text-[var(--text-main)] m-0">
            Lo que tenemos{" "}
            <em className="not-italic text-[var(--damage-sand)]">para vos</em>
          </h1>
          <span className="ml-auto text-[10px] tracking-[0.1em] uppercase text-[var(--damage-sand-dk)]">
            Tocuyo · Sublimación HD
          </span>
        </div>

        {/* Toolbar */}
        <div className="px-5 pb-[14px] flex flex-wrap items-center gap-2">
          {/* Búsqueda */}
          <div className="flex-1 min-w-[180px] relative">
            <span className="absolute left-[11px] top-1/2 -translate-y-1/2 text-[var(--damage-sand-dk)] pointer-events-none">
              <Ico.Search />
            </span>
            <input
              type="text"
              placeholder="Buscar productos..."
              value={searchQuery}
              onChange={e => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full box-border pl-[36px] pr-[34px] py-[9px] rounded-sm border border-[var(--damage-border-md)] bg-[var(--input-bg)] font-['Barlow'] text-[13px] text-[var(--text-main)] placeholder-[var(--color-muted)] outline-none transition-colors duration-200 focus:border-[var(--damage-sand)]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-[9px] top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer p-[2px] text-[var(--damage-sand-dk)] hover:text-[var(--damage-sand)] transition-colors duration-200 flex items-center"
              >
                <Ico.X />
              </button>
            )}
          </div>

          {/* Ordenar */}
          <div className="flex items-center gap-[6px] flex-shrink-0">
            <span className="text-[var(--damage-sand-dk)]"><Ico.Sort /></span>
            <select
              value={sort}
              onChange={e => { setSort(e.target.value as "default" | "az" | "price"); setCurrentPage(1); }}
              className={ctrlBase}
              style={{ background: "var(--bg-carbon)", color: "var(--text-main)" }}
            >
              <option value="default">Destacados</option>
              <option value="az">A – Z</option>
              <option value="price">Precio ↓</option>
            </select>
          </div>

          {/* Vista grid/lista */}
          <div className="flex border border-[var(--damage-border-md)] rounded-sm overflow-hidden flex-shrink-0">
            {(["grid", "list"] as const).map((mode, i) => (
              <button
                key={mode}
                title={mode === "grid" ? "Grilla" : "Lista"}
                onClick={() => setViewMode(mode)}
                className={[
                  "bg-transparent border-none cursor-pointer p-[9px_10px] flex items-center transition-all duration-150",
                  i === 0 ? "border-r border-[var(--damage-border-md)]" : "",
                  viewMode === mode
                    ? "bg-[var(--input-bg)] text-[var(--damage-sand)]"
                    : "text-[var(--damage-sand-dk)] hover:bg-[var(--input-bg)] hover:text-[var(--damage-sand)]",
                ].join(" ")}
              >
                {mode === "grid" ? <Ico.Grid /> : <Ico.List />}
              </button>
            ))}
          </div>
        </div>

        {/* Navegación por categorías + subcategorías */}
        {!isSearching && (
          <>
            {/* Desktop: tab strip de 2 niveles */}
            <TabStrip
              tree={categoryTree}
              activeCategory={activeCategory}
              activeSubcategory={activeSubcategory}
              onSelectCategory={handleCategoryChange}
              onSelectSubcategory={handleSubcategoryChange}
            />
            {/* Mobile: acordeón */}
            <CategoryAccordion
              tree={categoryTree}
              activeCategory={activeCategory}
              activeSubcategory={activeSubcategory}
              onSelectCategory={handleCategoryChange}
              onSelectSubcategory={handleSubcategoryChange}
            />
          </>
        )}
      </div>

      {/* ════ CONTENT ════════════════════════════════════════════ */}
      <div className={[
        "px-5 py-7 pb-20",
        !isSearching ? "lg:grid lg:grid-cols-[200px_1fr] lg:gap-7" : "",
      ].join(" ")}>

        {/* ── Sidebar árbol (desktop, sin búsqueda) ── */}
        {!isSearching && (
          <TreeSidebar
            tree={categoryTree}
            activeCategory={activeCategory}
            activeSubcategory={activeSubcategory}
            onSelectCategory={handleCategoryChange}
            onSelectSubcategory={handleSubcategoryChange}
          />
        )}

        {/* ── Main ── */}
        <main>
          {/* Estado de búsqueda */}
          {isSearching && (
            <p className="font-['Barlow'] text-[12px] tracking-[0.06em] text-[var(--damage-sand-dk)] pb-[18px]">
              {searching
                ? "Buscando..."
                : <><strong className="text-[var(--damage-sand)] font-semibold">{filtered.length}</strong>
                    {" "}resultado{filtered.length !== 1 ? "s" : ""} para{" "}
                    <strong className="text-[var(--damage-sand)] font-semibold">"{searchQuery}"</strong>
                  </>
              }
            </p>
          )}

          {/* Encabezado de resultados — muestra categoría > subcategoría */}
          {!loading && !error && !searching && (
            <div className="flex items-center justify-between pb-[18px] mb-5 border-b border-[var(--damage-border)]">
              <span className="font-['Barlow'] text-[11px] font-semibold tracking-[0.1em] uppercase text-[var(--damage-sand-dk)]">
                <span className="text-[var(--damage-sand)]">{filtered.length}</span>
                {" "}producto{filtered.length !== 1 ? "s" : ""}
                {activeCategory !== "Todos" && !isSearching && (
                  <>
                    {" "}·{" "}
                    <span className="text-[var(--text-muted)]">{activeCategory}</span>
                    {activeSubcategory && (
                      <>
                        <span className="mx-[5px] text-[var(--damage-border-md)]">›</span>
                        <span className="text-[var(--damage-sand)]">{activeSubcategory}</span>
                      </>
                    )}
                  </>
                )}
              </span>
              {sort === "price" && (
                <span className="font-['Barlow'] text-[10px] tracking-[0.08em] text-[var(--damage-sand-dk)]">
                  Ordenado por precio más bajo
                </span>
              )}
            </div>
          )}

          {/* Skeletons */}
          {(loading || (isSearching && searching)) && (
            <div className={[
              "grid gap-[2px] bg-[var(--damage-border)] border border-[var(--damage-border)]",
              viewMode === "grid"
                ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fill,minmax(260px,1fr))]"
                : "grid-cols-1",
            ].join(" ")}>
              {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          )}

          {/* Error */}
          {error && !loading && (
            <div className="flex flex-col items-center justify-center gap-[14px] py-20 text-center">
              <span className="text-[var(--damage-sand-dk)] opacity-50"><Ico.Inbox /></span>
              <p className="font-['Bebas_Neue'] text-[22px] tracking-[0.1em] text-[var(--text-faint)]">Error al cargar</p>
              <p className="text-[13px] text-[var(--text-faint)]">{error}</p>
              <button
                onClick={loadProducts}
                className="inline-flex items-center gap-[6px] px-[18px] py-[9px] rounded-sm border border-[rgba(192,80,74,0.3)] bg-[rgba(192,80,74,0.08)] font-['Barlow'] text-[12px] font-semibold tracking-[0.08em] uppercase text-[#c0504a] cursor-pointer hover:bg-[rgba(192,80,74,0.15)] transition-colors duration-200"
              >
                <Ico.Refresh /> Reintentar
              </button>
            </div>
          )}

          {/* Vacío */}
          {!loading && !error && !searching && filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-[14px] py-20 text-center">
              <span className="text-[var(--damage-sand-dk)] opacity-50"><Ico.Inbox /></span>
              <p className="font-['Bebas_Neue'] text-[22px] tracking-[0.1em] text-[var(--text-faint)]">
                {isSearching ? "Sin resultados" : "Sin productos"}
              </p>
              <p className="text-[13px] text-[var(--text-faint)]">
                {isSearching
                  ? `No encontramos nada para "${searchQuery}"`
                  : "No hay productos en esta categoría"}
              </p>
              {isSearching && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="inline-flex items-center gap-[6px] px-[18px] py-[9px] rounded-sm border border-[var(--damage-border-md)] bg-[var(--input-bg)] font-['Barlow'] text-[12px] font-semibold tracking-[0.08em] uppercase text-[var(--damage-sand-dk)] cursor-pointer hover:bg-[var(--border)] hover:text-[var(--damage-sand)] transition-all duration-200"
                >
                  <Ico.X /> Ver todos
                </button>
              )}
            </div>
          )}

          {/* Grid de productos */}
          {!loading && !error && !searching && filtered.length > 0 && (
            <>
              <div className={[
                "grid gap-[2px] bg-[var(--damage-border)] border border-[var(--damage-border)]",
                viewMode === "grid"
                  ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fill,minmax(260px,1fr))]"
                  : "grid-cols-1",
              ].join(" ")}>
                {paginated.map(product => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    viewMode={viewMode}
                    onOpenModal={setModalProduct}
                    onNavigate={navigate}
                  />
                ))}
              </div>

              <Pagination
                current={safePage}
                total={totalPages}
                totalItems={filtered.length}
                onChange={setCurrentPage}
              />
            </>
          )}
        </main>
      </div>
    </div>
  );
}