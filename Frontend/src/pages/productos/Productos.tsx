import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { apiService } from "../../services/apiService";
import type { ProductoWithImagenes } from "../../types/types";
import ImageModal from "./ImageModal";

/* ─── SVG Icons ─────────────────────────────────────────────── */
const IconSearch = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);
const IconX = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);
const IconCamera = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
    <circle cx="12" cy="13" r="4"/>
  </svg>
);
const IconTag = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/>
    <line x1="7" y1="7" x2="7.01" y2="7"/>
  </svg>
);
const IconMessage = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
  </svg>
);
const IconArrowRight = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
  </svg>
);
const IconSort = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/>
    <line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/>
    <line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
  </svg>
);
const IconRefresh = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10"/>
    <path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/>
  </svg>
);
const IconInbox = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/>
    <path d="M5.45 5.11L2 12v6a2 2 0 002 2h16a2 2 0 002-2v-6l-3.45-6.89A2 2 0 0016.76 4H7.24a2 2 0 00-1.79 1.11z"/>
  </svg>
);
const IconGrid = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
    <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
  </svg>
);
const IconList = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/>
    <line x1="8" y1="18" x2="21" y2="18"/>
    <line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/>
    <line x1="3" y1="18" x2="3.01" y2="18"/>
  </svg>
);

/* ─── Category icon map ─────────────────────────────────────── */
const CatIconMap: Record<string, () => JSX.Element> = {
  Bolsos:    () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>,
  Papelería: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg>,
  Regalos:   () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 010-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 000-5C13 2 12 7 12 7z"/></svg>,
  Ropa:      () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20.38 3.46L16 2a4 4 0 01-8 0L3.62 3.46a2 2 0 00-1.34 2.23l.58 3.57a1 1 0 00.99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 002-2V10h2.15a1 1 0 00.99-.84l.58-3.57a2 2 0 00-1.34-2.23z"/></svg>,
};

function CatIcon({ cat }: { cat: string }) {
  const Icon = CatIconMap[cat];
  if (Icon) return <Icon />;
  return <IconTag />;
}

/* ─── Skeleton card ─────────────────────────────────────────── */
function SkeletonCard() {
  return (
    <div className="prod-card prod-card--skeleton">
      <div className="prod-img-wrap skel-block" />
      <div className="prod-body">
        <div className="skel-line" style={{ width: "70%", height: "14px" }} />
        <div className="skel-line" style={{ width: "40%", height: "11px", marginTop: "8px" }} />
        <div style={{ marginTop: "auto", paddingTop: "16px", display: "flex", justifyContent: "space-between" }}>
          <div className="skel-line" style={{ width: "30%", height: "12px" }} />
          <div className="skel-line" style={{ width: "20%", height: "12px" }} />
        </div>
      </div>
    </div>
  );
}

/* ─── Helpers ────────────────────────────────────────────────── */
function getFirstImage(product: ProductoWithImagenes): string | null {
  if (product.imagen_principal && typeof product.imagen_principal === "object") {
    const ip = product.imagen_principal as { url?: string; imagen_path?: string };
    if (ip.url) return ip.url;
    if (ip.imagen_path) {
      if (ip.imagen_path.startsWith("http")) return ip.imagen_path;
      return `http://localhost:8000/${ip.imagen_path}`;
    }
  }
  if (!product.imagenes?.length) return null;
  let path = product.imagenes[0].url || product.imagenes[0].imagen_path;
  if (path.startsWith("http")) return path;
  path = path.replace(/^\/+/, "");
  if (!path.startsWith("productos/")) path = "productos/" + path;
  return `http://localhost:8000/${path}`;
}

/* ─── Component ─────────────────────────────────────────────── */
export default function Productos() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const catFromUrl   = searchParams.get("cat") ?? "Todos";
  const queryFromUrl = searchParams.get("q") ?? "";

  const [products, setProducts]             = useState<ProductoWithImagenes[]>([]);
  const [loading, setLoading]               = useState(true);
  const [error, setError]                   = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState(catFromUrl);
  const [sort, setSort]                     = useState<"default" | "az">("default");
  const [viewMode, setViewMode]             = useState<"grid" | "list">("grid");
  const [modalProduct, setModalProduct]     = useState<ProductoWithImagenes | null>(null);
  const [searchQuery, setSearchQuery]       = useState(queryFromUrl);
  const [searching, setSearching]           = useState(false);
  const [searchResults, setSearchResults]   = useState<ProductoWithImagenes[] | null>(null);
  const searchTimeout                       = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [currentPage, setCurrentPage]       = useState(1);
  const PAGE_SIZE = 12;

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiService.getProductos();
      setProducts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cargar productos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadProducts(); }, []);

  useEffect(() => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    const q = searchQuery.trim();
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (q) next.set("q", q); else next.delete("q");
      return next;
    }, { replace: true });
    if (!q) { setSearchResults(null); setSearching(false); return; }
    setSearching(true);
    searchTimeout.current = setTimeout(async () => {
      try {
        const results = await apiService.buscarProductos(q);
        setSearchResults(results);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 400);
    return () => { if (searchTimeout.current) clearTimeout(searchTimeout.current); };
  }, [searchQuery]);

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    setCurrentPage(1);
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (cat && cat !== "Todos") next.set("cat", cat); else next.delete("cat");
      return next;
    }, { replace: true });
  };

  const categories = useMemo(() => {
    const unique = [...new Set(products.map(p => p.categoria))];
    return ["Todos", ...unique.sort()];
  }, [products]);

  const filtered = useMemo(() => {
    const source = searchResults !== null ? searchResults : products;
    const base = activeCategory === "Todos" || searchResults !== null
      ? source
      : source.filter(p => p.categoria === activeCategory);
    return [...base].sort((a, b) =>
      sort === "az" ? a.descripcion.localeCompare(b.descripcion) : a.id - b.id
    );
  }, [products, searchResults, activeCategory, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage   = Math.min(currentPage, totalPages);
  const paginated  = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const getCategoryCount = (cat: string) =>
    cat === "Todos" ? products.length : products.filter(p => p.categoria === cat).length;

  const isSearching = searchQuery.trim().length > 0;

  return (
    <>
      <style>{`
        /* ── Base ── */
        .productos-page {
          min-height: 100vh;
          background: var(--damage-black);
          color: var(--damage-cream);
        }

        /* ── Page header ── */
        .page-header {
          border-bottom: 1px solid var(--damage-border);
          background: var(--damage-carbon);
          padding: 24px 0 0;
        }
        .page-header-inner {
          max-width: 1200px; margin: 0 auto;
          padding: 0 1.5rem;
          display: flex;
          align-items: baseline;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 16px;
        }
        .page-badge {
          display: inline-block;
          padding: 3px 10px;
          font-family: 'Barlow', sans-serif;
          font-size: 9px; font-weight: 600;
          letter-spacing: 0.18em; text-transform: uppercase;
          color: var(--damage-sand);
          background: rgba(201,169,110,0.10);
          border: 1px solid rgba(201,169,110,0.22);
          border-radius: 2px;
        }
        .page-h1 {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(26px, 3.5vw, 36px);
          letter-spacing: 0.06em; line-height: 1;
          color: var(--damage-cream);
          margin: 0;
        }
        .page-h1 em { font-style: italic; color: var(--damage-sand); }
        .page-sub {
          font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase;
          color: var(--damage-sand-dk);
          margin-left: auto;
        }

        /* ── Toolbar (search + controls) ── */
        .toolbar {
          display: flex; flex-wrap: wrap;
          align-items: center; gap: 10px;
          padding: 0 1.5rem;
          max-width: 1200px; margin: 0 auto;
          padding-bottom: 20px;
        }
        .search-wrap {
          flex: 1; min-width: 200px;
          position: relative;
        }
        .search-icon {
          position: absolute; left: 12px; top: 50%;
          transform: translateY(-50%);
          color: var(--damage-sand-dk);
          pointer-events: none;
        }
        .search-input {
          width: 100%;
          background: rgba(201,169,110,0.05);
          border: 1px solid var(--damage-border-md);
          border-radius: 2px;
          padding: 10px 36px 10px 38px;
          font-family: 'Barlow', sans-serif;
          font-size: 14px;
          color: var(--damage-cream);
          outline: none;
          transition: border-color 0.2s;
        }
        .search-input::placeholder { color: rgba(201,169,110,0.3); }
        .search-input:focus { border-color: var(--damage-sand); }
        .search-clear {
          position: absolute; right: 10px; top: 50%;
          transform: translateY(-50%);
          background: none; border: none; cursor: pointer;
          color: var(--damage-sand-dk);
          display: flex; align-items: center;
          transition: color 0.2s;
          padding: 2px;
        }
        .search-clear:hover { color: var(--damage-sand); }

        .ctrl-select {
          background: rgba(201,169,110,0.05);
          border: 1px solid var(--damage-border-md);
          border-radius: 2px;
          padding: 9px 12px;
          font-family: 'Barlow', sans-serif;
          font-size: 12px; font-weight: 600;
          letter-spacing: 0.06em; text-transform: uppercase;
          color: var(--damage-sand-dk);
          outline: none; cursor: pointer;
          display: flex; align-items: center; gap: 6px;
          transition: border-color 0.2s, color 0.2s;
        }
        .ctrl-select:hover, .ctrl-select:focus { border-color: var(--damage-sand); color: var(--damage-sand); }
        select.ctrl-select { appearance: none; }

        .view-toggle {
          display: flex;
          border: 1px solid var(--damage-border-md);
          border-radius: 2px;
          overflow: hidden;
        }
        .view-btn {
          background: none; border: none; cursor: pointer;
          padding: 9px 11px;
          color: var(--damage-sand-dk);
          display: flex; align-items: center;
          transition: background 0.15s, color 0.15s;
        }
        .view-btn:first-child { border-right: 1px solid var(--damage-border-md); }
        .view-btn:hover { background: rgba(201,169,110,0.07); color: var(--damage-sand); }
        .view-btn--active { background: rgba(201,169,110,0.12) !important; color: var(--damage-sand) !important; }

        /* ── Category tabs ── */
        .cat-tabs {
          border-top: 1px solid var(--damage-border);
          overflow-x: auto;
          scrollbar-width: none;
        }
        .cat-tabs::-webkit-scrollbar { display: none; }
        .cat-tabs-inner {
          max-width: 1200px; margin: 0 auto;
          padding: 0 1.5rem;
          display: flex; gap: 0;
        }
        .cat-tab {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 13px 18px;
          background: none; border: none; cursor: pointer;
          font-family: 'Barlow', sans-serif;
          font-size: 12px; font-weight: 600;
          letter-spacing: 0.1em; text-transform: uppercase;
          color: rgba(201,169,110,0.45);
          border-bottom: 2px solid transparent;
          white-space: nowrap;
          transition: color 0.2s, border-color 0.2s;
        }
        .cat-tab:hover { color: var(--damage-sand); }
        .cat-tab--active {
          color: var(--damage-sand) !important;
          border-bottom-color: var(--damage-sand) !important;
        }
        .cat-count {
          font-size: 10px;
          padding: 2px 6px;
          background: rgba(201,169,110,0.10);
          border-radius: 2px;
          color: var(--damage-sand-dk);
        }
        .cat-tab--active .cat-count {
          background: rgba(201,169,110,0.20);
          color: var(--damage-sand);
        }

        /* ── Layout ── */
        .content-wrap {
          max-width: 1200px; margin: 0 auto;
          padding: 32px 1.5rem 80px;
          display: grid;
          grid-template-columns: 220px 1fr;
          gap: 32px;
        }
        @media (max-width: 1023px) {
          .content-wrap { grid-template-columns: 1fr; }
          .sidebar { display: none; }
        }

        /* ── Sidebar ── */
        .sidebar { position: sticky; top: 80px; align-self: start; }
        .sidebar-label {
          font-size: 9px; font-weight: 600;
          letter-spacing: 0.2em; text-transform: uppercase;
          color: var(--damage-sand-dk);
          margin-bottom: 12px;
          display: block;
        }
        .sidebar-list { list-style: none; padding: 0; margin: 0 0 24px; }
        .sidebar-item {
          width: 100%;
          display: flex; align-items: center; justify-content: space-between;
          padding: 9px 12px;
          background: none; border: none; cursor: pointer;
          font-family: 'Barlow', sans-serif;
          font-size: 13px; font-weight: 500;
          color: rgba(240,230,208,0.5);
          border-left: 2px solid transparent;
          transition: color 0.15s, border-color 0.15s, background 0.15s;
          text-align: left;
        }
        .sidebar-item:hover { color: var(--damage-cream); background: rgba(201,169,110,0.04); }
        .sidebar-item--active {
          color: var(--damage-sand) !important;
          border-left-color: var(--damage-sand) !important;
          background: rgba(201,169,110,0.07) !important;
        }
        .sidebar-item-left { display: flex; align-items: center; gap: 8px; }
        .sidebar-count {
          font-size: 11px;
          color: var(--damage-sand-dk);
        }
        .sidebar-item--active .sidebar-count { color: var(--damage-sand); }

        .sidebar-cta {
          border: 1px solid var(--damage-border-md);
          background: var(--damage-carbon);
          padding: 20px;
          position: relative;
          overflow: hidden;
        }
        .sidebar-cta::before {
          content: '';
          position: absolute; top: 0; left: 0; right: 0; height: 2px;
          background: var(--damage-sand);
        }
        .sidebar-cta-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 18px; letter-spacing: 0.1em;
          color: var(--damage-cream);
          margin-bottom: 8px;
        }
        .sidebar-cta-desc {
          font-size: 12px; line-height: 1.6;
          color: rgba(240,230,208,0.45);
          margin-bottom: 16px;
        }

        /* ── Search status ── */
        .search-status {
          font-family: 'Barlow', sans-serif;
          font-size: 12px; letter-spacing: 0.06em;
          color: var(--damage-sand-dk);
          padding: 10px 0 20px;
        }
        .search-status strong { color: var(--damage-sand); font-weight: 600; }

        /* ── Results header ── */
        .results-header {
          display: flex; align-items: center; justify-content: space-between;
          padding-bottom: 20px;
          border-bottom: 1px solid var(--damage-border);
          margin-bottom: 24px;
        }
        .results-count {
          font-family: 'Barlow', sans-serif;
          font-size: 12px; font-weight: 600;
          letter-spacing: 0.1em; text-transform: uppercase;
          color: var(--damage-sand-dk);
        }
        .results-count span { color: var(--damage-sand); }

        /* ── Product grid ── */
        .prod-grid {
          display: grid;
          gap: 1px;
          background: var(--damage-border);
          border: 1px solid var(--damage-border);
        }
        .prod-grid--grid {
          grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
        }
        .prod-grid--list {
          grid-template-columns: 1fr;
        }

        /* ── Product card ── */
        .prod-card {
          background: var(--damage-carbon);
          display: flex; flex-direction: column;
          transition: background 0.2s;
          cursor: default;
          position: relative;
          overflow: hidden;
        }
        .prod-grid--list .prod-card {
          flex-direction: row;
        }
        .prod-card:hover { background: var(--damage-charcoal); }

        .prod-img-wrap {
          position: relative;
          background: rgba(201,169,110,0.04);
          overflow: hidden;
          flex-shrink: 0;
        }
        .prod-grid--grid .prod-img-wrap {
          height: 200px;
        }
        .prod-grid--list .prod-img-wrap {
          width: 120px; height: 120px;
        }

        .prod-img {
          width: 100%; height: 100%;
          object-fit: cover;
          transition: transform 0.4s ease;
        }
        .prod-card:hover .prod-img { transform: scale(1.04); }

        .prod-placeholder {
          width: 100%; height: 100%;
          display: flex; align-items: center; justify-content: center;
          font-family: 'Bebas Neue', sans-serif;
          font-size: 48px; letter-spacing: 0.06em;
          color: rgba(201,169,110,0.15);
        }

        .prod-cat-badge {
          position: absolute; top: 10px; left: 10px;
          display: inline-flex; align-items: center; gap: 5px;
          padding: 4px 8px;
          background: rgba(17,17,9,0.75);
          backdrop-filter: blur(4px);
          border: 1px solid var(--damage-border-md);
          font-family: 'Barlow', sans-serif;
          font-size: 10px; font-weight: 600;
          letter-spacing: 0.08em; text-transform: uppercase;
          color: var(--damage-sand);
          border-radius: 2px;
        }
        .prod-img-count {
          position: absolute; top: 10px; right: 10px;
          display: inline-flex; align-items: center; gap: 4px;
          padding: 4px 8px;
          background: rgba(17,17,9,0.75);
          backdrop-filter: blur(4px);
          border: 1px solid var(--damage-border-md);
          font-family: 'Barlow', sans-serif;
          font-size: 10px; font-weight: 600;
          color: var(--damage-sand-dk);
          border-radius: 2px;
          cursor: pointer;
          border: none;
          transition: color 0.15s;
        }
        .prod-img-count:hover { color: var(--damage-sand); }

        /* Quick action overlay */
        .prod-action-overlay {
          position: absolute; inset-x: 0; bottom: 0;
          padding: 10px;
          transform: translateY(100%);
          transition: transform 0.28s ease;
        }
        .prod-card:hover .prod-action-overlay { transform: translateY(0); }

        .prod-body {
          flex: 1; display: flex; flex-direction: column;
          padding: 16px 18px;
        }
        .prod-name {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 17px; letter-spacing: 0.08em;
          color: var(--damage-cream);
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
          margin-bottom: 4px;
        }
        .prod-cat {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 11px; font-weight: 600;
          letter-spacing: 0.08em; text-transform: uppercase;
          color: var(--damage-sand-dk);
          margin-bottom: 12px;
        }
        .prod-footer {
          margin-top: auto;
          display: flex; align-items: center; justify-content: space-between;
          padding-top: 12px;
          border-top: 1px solid var(--damage-border);
        }
        .prod-price {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 14px; letter-spacing: 0.1em;
          color: var(--damage-sand);
        }
        .prod-cta {
          display: inline-flex; align-items: center; gap: 5px;
          background: none; border: none; cursor: pointer;
          font-family: 'Barlow', sans-serif;
          font-size: 11px; font-weight: 600;
          letter-spacing: 0.08em; text-transform: uppercase;
          color: rgba(240,230,208,0.4);
          transition: color 0.15s;
          padding: 0;
        }
        .prod-cta:hover { color: var(--damage-sand); }

        /* ── Primary button (inline) ── */
        .btn-primary {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 9px 18px;
          background: var(--damage-sand);
          color: var(--damage-black);
          font-family: 'Bebas Neue', sans-serif;
          font-size: 14px; letter-spacing: 0.1em;
          border: none; border-radius: 2px; cursor: pointer;
          width: 100%;
          justify-content: center;
          transition: background 0.2s;
        }
        .btn-primary:hover { background: var(--damage-sand-lt); }

        .btn-ghost-sm {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 9px 16px;
          background: transparent;
          color: var(--damage-sand);
          font-family: 'Bebas Neue', sans-serif;
          font-size: 14px; letter-spacing: 0.1em;
          border: 1px solid rgba(201,169,110,0.35);
          border-radius: 2px; cursor: pointer;
          width: 100%;
          justify-content: center;
          transition: background 0.2s;
        }
        .btn-ghost-sm:hover { background: rgba(201,169,110,0.08); }

        /* ── States ── */
        .state-center {
          display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          padding: 80px 20px; text-align: center;
          gap: 16px;
        }
        .state-icon { color: var(--damage-sand-dk); opacity: 0.5; }
        .state-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 24px; letter-spacing: 0.1em;
          color: rgba(240,230,208,0.4);
        }
        .state-sub {
          font-size: 13px; color: rgba(240,230,208,0.3);
        }

        .spinner {
          width: 32px; height: 32px;
          border: 2px solid var(--damage-border-md);
          border-top-color: var(--damage-sand);
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* ── Skeleton ── */
        @keyframes shimmer {
          0%   { background-position: -400px 0; }
          100% { background-position: 400px 0; }
        }
        .skel-block, .skel-line {
          background: linear-gradient(90deg, rgba(201,169,110,0.06) 25%, rgba(201,169,110,0.12) 50%, rgba(201,169,110,0.06) 75%);
          background-size: 800px 100%;
          animation: shimmer 1.4s ease-in-out infinite;
          border-radius: 2px;
        }
        .skel-block { height: 200px; width: 100%; }
        .prod-card--skeleton { pointer-events: none; }

        /* ── Pagination ── */
        .pagination {
          display: flex; align-items: center; justify-content: center;
          gap: 4px;
          padding: 32px 0 0;
          border-top: 1px solid var(--damage-border);
          margin-top: 32px;
        }
        .page-btn {
          min-width: 36px; height: 36px;
          display: inline-flex; align-items: center; justify-content: center;
          background: none;
          border: 1px solid var(--damage-border-md);
          border-radius: 2px; cursor: pointer;
          font-family: 'Bebas Neue', sans-serif;
          font-size: 15px; letter-spacing: 0.06em;
          color: var(--damage-sand-dk);
          transition: background 0.15s, color 0.15s, border-color 0.15s;
          padding: 0 8px;
        }
        .page-btn:hover:not(:disabled) {
          background: rgba(201,169,110,0.08);
          border-color: var(--damage-sand);
          color: var(--damage-sand);
        }
        .page-btn--active {
          background: var(--damage-sand) !important;
          border-color: var(--damage-sand) !important;
          color: var(--damage-black) !important;
        }
        .page-btn:disabled {
          opacity: 0.25; cursor: default;
        }
        .page-ellipsis {
          color: var(--damage-sand-dk);
          font-size: 13px;
          padding: 0 4px;
          opacity: 0.5;
        }
        .page-info {
          font-family: 'Barlow', sans-serif;
          font-size: 11px; font-weight: 600;
          letter-spacing: 0.1em; text-transform: uppercase;
          color: var(--damage-sand-dk);
          text-align: center;
          margin-top: 12px;
        }
        .page-info span { color: var(--damage-sand); }
        .btn-retry {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 9px 18px;
          background: rgba(192,80,74,0.08);
          border: 1px solid rgba(192,80,74,0.3);
          border-radius: 2px; cursor: pointer;
          font-family: 'Barlow', sans-serif;
          font-size: 12px; font-weight: 600;
          letter-spacing: 0.08em; text-transform: uppercase;
          color: #c0504a;
          transition: background 0.2s;
        }
        .btn-retry:hover { background: rgba(192,80,74,0.15); }

        .btn-clear {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 9px 18px;
          background: rgba(201,169,110,0.08);
          border: 1px solid var(--damage-border-md);
          border-radius: 2px; cursor: pointer;
          font-family: 'Barlow', sans-serif;
          font-size: 12px; font-weight: 600;
          letter-spacing: 0.08em; text-transform: uppercase;
          color: var(--damage-sand-dk);
          transition: background 0.2s, color 0.2s;
        }
        .btn-clear:hover { background: rgba(201,169,110,0.14); color: var(--damage-sand); }
      `}</style>

      <div className="productos-page">
        {modalProduct && (
          <ImageModal
            descripcion={modalProduct.descripcion}
            categoria={modalProduct.categoria}
            imagenes={modalProduct.imagenes ?? []}
            onClose={() => setModalProduct(null)}
          />
        )}

        {/* ── Page header ─────────────────────────────────── */}
        <div className="page-header">
          <div className="page-header-inner">
            <span className="page-badge">Catálogo 2025</span>
            <h1 className="page-h1">Lo que tenemos <em>para vos</em></h1>
            <span className="page-sub">Tocuyo · Sublimación HD</span>
          </div>

          {/* Toolbar */}
          <div className="toolbar">
            <div className="search-wrap">
              <span className="search-icon"><IconSearch /></span>
              <input
                className="search-input"
                type="text"
                placeholder="Buscar productos o categorías..."
                value={searchQuery}
                onChange={e => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              />
              {searchQuery && (
                <button className="search-clear" onClick={() => setSearchQuery("")}>
                  <IconX />
                </button>
              )}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <IconSort />
            </div>
            <select
              className="ctrl-select"
              value={sort}
              onChange={e => { setSort(e.target.value as typeof sort); setCurrentPage(1); }}
            >
              <option value="default">Destacados</option>
              <option value="az">A – Z</option>
            </select>

            <div className="view-toggle">
              <button
                className={`view-btn${viewMode === "grid" ? " view-btn--active" : ""}`}
                onClick={() => setViewMode("grid")}
                title="Vista grilla"
              ><IconGrid /></button>
              <button
                className={`view-btn${viewMode === "list" ? " view-btn--active" : ""}`}
                onClick={() => setViewMode("list")}
                title="Vista lista"
              ><IconList /></button>
            </div>
          </div>

          {/* Category tabs (hidden when searching) */}
          {!isSearching && (
            <div className="cat-tabs">
              <div className="cat-tabs-inner">
                {categories.map(cat => (
                  <button
                    key={cat}
                    className={`cat-tab${activeCategory === cat ? " cat-tab--active" : ""}`}
                    onClick={() => handleCategoryChange(cat)}
                  >
                    <CatIcon cat={cat} />
                    {cat}
                    <span className="cat-count">{getCategoryCount(cat)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── Content ─────────────────────────────────────── */}
        <div className="content-wrap">

          {/* Sidebar */}
          {!isSearching && (
            <aside className="sidebar">
              <span className="sidebar-label">Categorías</span>
              <ul className="sidebar-list">
                {categories.map(cat => (
                  <li key={cat}>
                    <button
                      className={`sidebar-item${activeCategory === cat ? " sidebar-item--active" : ""}`}
                      onClick={() => handleCategoryChange(cat)}
                    >
                      <span className="sidebar-item-left">
                        <CatIcon cat={cat} />
                        {cat}
                      </span>
                      <span className="sidebar-count">{getCategoryCount(cat)}</span>
                    </button>
                  </li>
                ))}
              </ul>

              <div className="sidebar-cta">
                <div className="sidebar-cta-title">¿Algo especial?</div>
                <p className="sidebar-cta-desc">Personalizamos con tu logo, foto o diseño. Consultanos sin compromiso.</p>
                <button className="btn-primary" onClick={() => navigate("/contacto")}>
                  Hablar con nosotros <IconArrowRight />
                </button>
              </div>
            </aside>
          )}

          {/* Main */}
          <main>
            {/* Search status */}
            {isSearching && (
              <div className="search-status">
                {searching
                  ? "Buscando..."
                  : <><strong>{filtered.length}</strong> resultado{filtered.length !== 1 ? "s" : ""} para <strong>"{searchQuery}"</strong></>
                }
              </div>
            )}

            {/* Results header (when not loading) */}
            {!loading && !error && !searching && (
              <div className="results-header">
                <span className="results-count">
                  <span>{filtered.length}</span> producto{filtered.length !== 1 ? "s" : ""}
                  {activeCategory !== "Todos" && !isSearching && <> · {activeCategory}</>}
                </span>
              </div>
            )}

            {/* Loading skeletons */}
            {(loading || (isSearching && searching)) && (
              <div className={`prod-grid prod-grid--${viewMode}`}>
                {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
              </div>
            )}

            {/* Error */}
            {error && !loading && (
              <div className="state-center">
                <div className="state-icon"><IconInbox /></div>
                <div className="state-title">Error al cargar</div>
                <p className="state-sub">{error}</p>
                <button className="btn-retry" onClick={loadProducts}>
                  <IconRefresh /> Reintentar
                </button>
              </div>
            )}

            {/* Empty */}
            {!loading && !error && !searching && filtered.length === 0 && (
              <div className="state-center">
                <div className="state-icon"><IconInbox /></div>
                <div className="state-title">
                  {isSearching ? "Sin resultados" : "Sin productos"}
                </div>
                <p className="state-sub">
                  {isSearching
                    ? `No encontramos nada para "${searchQuery}"`
                    : "No hay productos en esta categoría"}
                </p>
                {isSearching && (
                  <button className="btn-clear" onClick={() => setSearchQuery("")}>
                    <IconX /> Ver todos los productos
                  </button>
                )}
              </div>
            )}

            {/* Product grid */}
            {!loading && !error && !searching && filtered.length > 0 && (
              <>
                <div className={`prod-grid prod-grid--${viewMode}`}>
                  {paginated.map(product => {
                    const firstImage = getFirstImage(product);
                    const imgCount   = product.imagenes?.length ?? 0;
                    return (
                      <div key={product.id} className="prod-card">
                        {/* Image */}
                        <div className="prod-img-wrap">
                          {firstImage ? (
                            <img
                              src={firstImage}
                              alt={product.descripcion}
                              className="prod-img"
                              onError={e => { (e.target as HTMLImageElement).style.display = "none"; }}
                            />
                          ) : (
                            <div className="prod-placeholder">
                              {product.descripcion[0].toUpperCase()}
                            </div>
                          )}

                          <div className="prod-cat-badge">
                            <CatIcon cat={product.categoria} />
                            {product.categoria}
                          </div>

                          {imgCount > 0 && (
                            <button
                              className="prod-img-count"
                              onClick={() => setModalProduct(product)}
                              aria-label={`Ver ${imgCount} imágenes`}
                            >
                              <IconCamera /> {imgCount}
                            </button>
                          )}

                          {/* Quick action */}
                          <div className="prod-action-overlay">
                            <button className="btn-primary" onClick={() => navigate("/contacto")}>
                              <IconMessage /> Consultar precio
                            </button>
                          </div>
                        </div>

                        {/* Body */}
                        <div className="prod-body">
                          <div className="prod-name">{product.descripcion}</div>
                          <div className="prod-cat">
                            <CatIcon cat={product.categoria} />
                            {product.categoria}
                          </div>
                          <div className="prod-footer">
                            <span className="prod-price">A consultar</span>
                            <button className="prod-cta" onClick={() => navigate("/contacto")}>
                              Cotizar <IconArrowRight />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <>
                    <div className="pagination">
                      {/* Prev */}
                      <button
                        className="page-btn"
                        disabled={safePage === 1}
                        onClick={() => { setCurrentPage(p => p - 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                      >
                        ‹
                      </button>

                      {/* Page numbers */}
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => {
                        const show = n === 1 || n === totalPages || Math.abs(n - safePage) <= 1;
                        const isEllipsis = !show && (n === safePage - 2 || n === safePage + 2);
                        if (isEllipsis) return <span key={n} className="page-ellipsis">···</span>;
                        if (!show) return null;
                        return (
                          <button
                            key={n}
                            className={`page-btn${n === safePage ? " page-btn--active" : ""}`}
                            onClick={() => { setCurrentPage(n); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                          >
                            {n}
                          </button>
                        );
                      })}

                      {/* Next */}
                      <button
                        className="page-btn"
                        disabled={safePage === totalPages}
                        onClick={() => { setCurrentPage(p => p + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                      >
                        ›
                      </button>
                    </div>
                    <p className="page-info">
                      Página <span>{safePage}</span> de <span>{totalPages}</span>
                      {" · "}<span>{filtered.length}</span> producto{filtered.length !== 1 ? "s" : ""}
                    </p>
                  </>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </>
  );
}