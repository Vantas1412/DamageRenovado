// src/pages/admin/categorias/CategoriasTab.tsx
import { useState, useEffect, useCallback } from "react";
import type { Categoria, Subcategoria } from "../../../types/types";
import { apiService } from "../../../services/apiService";
import {
  useToast, ToastContainer, ConfirmDialog, EmptyState, SkeletonList,
} from "../../../components/ui";
import { S } from "../productos/index";
import { Field, InputEl, SelectEl } from "../productos/Primitives";

/* ─── Responsive styles injected once ───────────────────────── */
const RESPONSIVE_CSS = `
@keyframes dmg-spin { to { transform: rotate(360deg); } }

/* ── Card base ── */
.dmg-cat-card {
  border: 1px solid var(--damage-border);
  border-radius: 5px;
  overflow: hidden;
  background: var(--damage-carbon);
}

/* ── Row header ── */
.dmg-cat-row-header {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 12px;
  min-width: 0;
  position: relative;
}

/* ── Name: takes all free space, wraps naturally ── */
.dmg-cat-name {
  flex: 1 1 0;
  font-family: 'Bebas Neue', sans-serif;
  font-size: 15px;
  letter-spacing: 0.06em;
  color: var(--damage-cream);
  word-break: break-word;
  min-width: 0;
}

/* ── Meta badges: shrink but never grow ── */
.dmg-cat-meta {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 0 0 auto;
}

/* ── Action buttons: hidden on desktop, revealed on hover ── */
.dmg-cat-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 0 0 auto;
  opacity: 0;
  transition: opacity 0.15s ease;
}
.dmg-cat-card:hover .dmg-cat-actions,
.dmg-cat-card:focus-within .dmg-cat-actions {
  opacity: 1;
}

/* ── Subcategory row ── */
.dmg-sub-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px 8px 28px;
  border-bottom: 1px solid var(--damage-border);
  background: rgba(0,0,0,0.12);
  min-width: 0;
}

.dmg-sub-name {
  flex: 1 1 0;
  font-family: 'Barlow', sans-serif;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-muted);
  word-break: break-word;
  min-width: 0;
}

/* Sub actions same hover pattern */
.dmg-sub-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 0 0 auto;
  opacity: 0;
  transition: opacity 0.15s ease;
}
.dmg-sub-row:hover .dmg-sub-actions,
.dmg-sub-row:focus-within .dmg-sub-actions {
  opacity: 1;
}

/* ── Mobile: always show actions, hide id badges ── */
@media (max-width: 600px) {
  .dmg-cat-actions,
  .dmg-sub-actions {
    opacity: 1 !important;
  }
  .dmg-cat-row-header {
    padding: 9px 10px;
    gap: 6px;
  }
  .dmg-sub-row {
    padding: 8px 8px 8px 20px;
    gap: 6px;
  }
  .dmg-badge-id,
  .dmg-sub-badge-id {
    display: none !important;
  }
  .dmg-cat-name {
    font-size: 13px;
  }
}

/* ── Very small: also hide sub count badge ── */
@media (max-width: 360px) {
  .dmg-badge-sub {
    display: none !important;
  }
  .dmg-cat-name {
    font-size: 12px;
  }
}
`;

/* ─── Iconos ─────────────────────────────────────────────── */
const IconPlus = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);
const IconEdit = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);
const IconTrash = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
    <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
  </svg>
);
const IconCheck = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);
const IconX = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);
const IconLoader = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    style={{ animation: "dmg-spin 0.8s linear infinite" }}>
    <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeOpacity="0.3"/>
    <path d="M21 12a9 9 0 00-9-9"/>
  </svg>
);
const IconTag = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/>
    <line x1="7" y1="7" x2="7.01" y2="7"/>
  </svg>
);
const IconSubtag = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 7H9a2 2 0 00-2 2v9a2 2 0 002 2h11a2 2 0 002-2V9a2 2 0 00-2-2z"/>
    <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/>
  </svg>
);
const IconChevronDown = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);
const IconChevronRight = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6"/>
  </svg>
);

/* ─── Inline editable row ─────────────────────────────────── */
function InlineEditRow({
  value,
  onSave,
  onCancel,
  saving,
  placeholder,
}: {
  value: string;
  onSave: (v: string) => void;
  onCancel: () => void;
  saving: boolean;
  placeholder?: string;
}) {
  const [val, setVal] = useState(value);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, flex: 1, minWidth: 0 }}>
      <InputEl
        value={val}
        onChange={e => setVal(e.target.value)}
        placeholder={placeholder}
        maxLength={80}
        autoFocus
        onKeyDown={e => {
          if (e.key === "Enter") onSave(val.trim());
          if (e.key === "Escape") onCancel();
        }}
        style={{ ...S.input, padding: "7px 10px", fontSize: 13, minWidth: 0, flex: 1 }}
      />
      <button
        style={{ ...S.iconBtn, width: 30, height: 30, flexShrink: 0, background: "rgba(201,169,110,0.12)", color: "var(--damage-sand)" }}
        onClick={() => onSave(val.trim())}
        disabled={saving || !val.trim()}
        title="Guardar"
      >
        {saving ? <IconLoader /> : <IconCheck />}
      </button>
      <button style={{ ...S.iconBtn, width: 30, height: 30, flexShrink: 0 }} onClick={onCancel} title="Cancelar">
        <IconX />
      </button>
    </div>
  );
}

/* ─── Add row inline ─────────────────────────────────────── */
function AddRow({
  onAdd,
  placeholder,
  adding,
}: {
  onAdd: (v: string) => void;
  placeholder: string;
  adding: boolean;
}) {
  const [val, setVal] = useState("");
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          padding: "7px 12px",
          background: "rgba(201,169,110,0.06)",
          border: "1px dashed var(--damage-border-md)",
          borderRadius: 5, cursor: "pointer",
          fontFamily: "'Barlow', sans-serif", fontSize: 11, fontWeight: 700,
          letterSpacing: "0.06em", textTransform: "uppercase",
          color: "var(--damage-sand-dk)",
          transition: "all 0.15s",
        }}
      >
        <IconPlus /> Agregar
      </button>
    );
  }

  const submit = () => {
    if (!val.trim()) return;
    onAdd(val.trim());
    setVal("");
    setOpen(false);
  };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <InputEl
        value={val}
        onChange={e => setVal(e.target.value)}
        placeholder={placeholder}
        maxLength={80}
        autoFocus
        onKeyDown={e => {
          if (e.key === "Enter") submit();
          if (e.key === "Escape") { setOpen(false); setVal(""); }
        }}
        style={{ ...S.input, padding: "7px 10px", fontSize: 13, minWidth: 0, flex: 1 }}
      />
      <button
        style={{ ...S.iconBtn, width: 30, height: 30, flexShrink: 0, background: "rgba(201,169,110,0.12)", color: "var(--damage-sand)" }}
        onClick={submit}
        disabled={adding || !val.trim()}
        title="Guardar"
      >
        {adding ? <IconLoader /> : <IconCheck />}
      </button>
      <button
        style={{ ...S.iconBtn, width: 30, height: 30, flexShrink: 0 }}
        onClick={() => { setOpen(false); setVal(""); }}
        title="Cancelar"
      >
        <IconX />
      </button>
    </div>
  );
}

/* ─── Subcategory row ─────────────────────────────────────── */
function SubcatRow({
  sub,
  onEdit,
  onDelete,
}: {
  sub: Subcategoria;
  onEdit: (id: number, nombre: string) => void;
  onDelete: (id: number, nombre: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async (nombre: string) => {
    if (!nombre) return;
    setSaving(true);
    try {
      await onEdit(sub.id, nombre);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dmg-sub-row">
      <span style={{ color: "rgba(201,169,110,0.3)", flexShrink: 0, display: "flex" }}><IconSubtag /></span>

      {editing ? (
        <InlineEditRow
          value={sub.nombre}
          onSave={handleSave}
          onCancel={() => setEditing(false)}
          saving={saving}
          placeholder="Nombre de subcategoría"
        />
      ) : (
        <>
          <span className="dmg-sub-name">{sub.nombre}</span>

          <div className="dmg-cat-meta">
            <span className="dmg-sub-badge-id" style={{
              fontFamily: "'Barlow', sans-serif", fontSize: 10,
              color: "var(--text-faint)", opacity: 0.5, whiteSpace: "nowrap",
            }}>
              #{sub.id}
            </span>
          </div>

          <div className="dmg-sub-actions">
            <button title="Editar" style={{ ...S.iconBtn, width: 28, height: 28 }} onClick={() => setEditing(true)}>
              <IconEdit />
            </button>
            <button
              title="Eliminar"
              style={{ ...S.iconBtn, width: 28, height: 28, background: "rgba(192,80,74,0.06)", borderColor: "rgba(192,80,74,0.18)", color: "#c0504a" }}
              onClick={() => onDelete(sub.id, sub.nombre)}
            >
              <IconTrash />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/* ─── Category row ────────────────────────────────────────── */
function CatRow({
  cat,
  subcats,
  onEditCat,
  onDeleteCat,
  onAddSub,
  onEditSub,
  onDeleteSub,
}: {
  cat: Categoria;
  subcats: Subcategoria[];
  onEditCat: (id: number, nombre: string) => Promise<void>;
  onDeleteCat: (id: number, nombre: string) => void;
  onAddSub: (catId: number, nombre: string) => Promise<void>;
  onEditSub: (id: number, nombre: string) => Promise<void>;
  onDeleteSub: (id: number, nombre: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [addingSub, setAddingSub] = useState(false);

  const handleSaveCat = async (nombre: string) => {
    if (!nombre) return;
    setSaving(true);
    try {
      await onEditCat(cat.id, nombre);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleAddSub = async (nombre: string) => {
    setAddingSub(true);
    try {
      await onAddSub(cat.id, nombre);
      setExpanded(true);
    } finally {
      setAddingSub(false);
    }
  };

  return (
    <div className="dmg-cat-card">
      {/* Cat header */}
      <div
        className="dmg-cat-row-header"
        style={{
          background: expanded ? "rgba(201,169,110,0.05)" : "transparent",
          borderBottom: expanded && subcats.length > 0 ? "1px solid var(--damage-border)" : "none",
        }}
      >
        {/* Chevron toggle */}
        <button
          onClick={() => setExpanded(v => !v)}
          style={{
            background: "none", border: "none", cursor: "pointer", padding: "2px 2px 0",
            color: subcats.length > 0 ? "var(--damage-sand-dk)" : "var(--damage-border)",
            flexShrink: 0, display: "flex", alignItems: "flex-start",
          }}
          title={expanded ? "Contraer" : "Expandir"}
        >
          {expanded ? <IconChevronDown /> : <IconChevronRight />}
        </button>

        {/* Tag icon */}
        <span style={{ color: "var(--damage-sand)", flexShrink: 0, display: "flex", alignItems: "flex-start", paddingTop: 1 }}>
          <IconTag />
        </span>

        {editing ? (
          <InlineEditRow
            value={cat.nombre}
            onSave={handleSaveCat}
            onCancel={() => setEditing(false)}
            saving={saving}
            placeholder="Nombre de categoría"
          />
        ) : (
          <>
            {/* Name — takes all remaining space, truncates */}
            <span className="dmg-cat-name">{cat.nombre}</span>

            {/* Meta badges — hidden on very small screens via CSS */}
            <div className="dmg-cat-meta">
              <span className="dmg-badge-id" style={{
                fontFamily: "'Barlow', sans-serif", fontSize: 10,
                color: "var(--text-faint)", opacity: 0.5, whiteSpace: "nowrap",
              }}>
                #{cat.id}
              </span>

              {subcats.length > 0 && (
                <span className="dmg-badge-sub" style={{
                  fontFamily: "'Barlow', sans-serif", fontSize: 9, fontWeight: 700,
                  letterSpacing: "0.1em", textTransform: "uppercase",
                  color: "var(--damage-sand-dk)", opacity: 0.7,
                  background: "rgba(201,169,110,0.1)",
                  border: "1px solid rgba(201,169,110,0.15)",
                  borderRadius: 3, padding: "2px 5px", whiteSpace: "nowrap",
                }}>
                  {subcats.length} sub
                </span>
              )}
            </div>

            {/* Action buttons */}
            <div className="dmg-cat-actions">
              <button title="Editar categoría" style={{ ...S.iconBtn, width: 30, height: 30 }} onClick={() => setEditing(true)}>
                <IconEdit />
              </button>
              <button
                title="Eliminar categoría"
                style={{ ...S.iconBtn, width: 30, height: 30, background: "rgba(192,80,74,0.06)", borderColor: "rgba(192,80,74,0.18)", color: "#c0504a" }}
                onClick={() => onDeleteCat(cat.id, cat.nombre)}
              >
                <IconTrash />
              </button>
            </div>
          </>
        )}
      </div>

      {/* Subcats */}
      {expanded && (
        <div>
          {subcats.map(sub => (
            <SubcatRow
              key={sub.id}
              sub={sub}
              onEdit={onEditSub}
              onDelete={onDeleteSub}
            />
          ))}
          <div style={{ padding: "10px 10px 10px 28px", background: "rgba(0,0,0,0.08)" }}>
            <AddRow
              onAdd={handleAddSub}
              placeholder="Nueva subcategoría…"
              adding={addingSub}
            />
          </div>
        </div>
      )}
    </div>
  );
}

/* ════ CATEGORIAS TAB ════════════════════════════════════════ */
export default function CategoriasTab({
  onStatsChange,
}: {
  onStatsChange?: (cats: number, subcats: number) => void;
}) {
  const { toasts, push: toast } = useToast();
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [subcategorias, setSubcategorias] = useState<Subcategoria[]>([]);
  const [loading, setLoading] = useState(false);
  const [addingCat, setAddingCat] = useState(false);

  const [confirmDel, setConfirmDel] = useState<{
    type: "categoria" | "subcategoria";
    id: number;
    nombre: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [cats, subs] = await Promise.all([
        apiService.getCategorias(),
        apiService.getSubcategorias(),
      ]);
      setCategorias(cats);
      setSubcategorias(subs);
      onStatsChange?.(cats.length, subs.length);
    } catch {
      toast("Error al cargar categorías", "err");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, []);

  /* ── Cat CRUD ─────────────────────────────────────────────── */
  const handleAddCat = async (nombre: string) => {
    setAddingCat(true);
    try {
      const cat = await apiService.createCategoria(nombre);
      setCategorias(prev => [...prev, cat]);
      onStatsChange?.(categorias.length + 1, subcategorias.length);
      toast("Categoría creada ✓");
    } catch (err) {
      toast((err as Error).message, "err");
    } finally {
      setAddingCat(false);
    }
  };

  const handleEditCat = async (id: number, nombre: string) => {
    const cat = await apiService.updateCategoria(id, nombre);
    setCategorias(prev => prev.map(c => c.id === id ? cat : c));
    toast("Categoría actualizada ✓");
  };

  const handleDeleteCat = async () => {
    if (!confirmDel) return;
    setDeleting(true);
    try {
      await apiService.deleteCategoria(confirmDel.id);
      setCategorias(prev => prev.filter(c => c.id !== confirmDel.id));
      setSubcategorias(prev => prev.filter(s => s.categoria_id !== confirmDel.id));
      toast("Categoría eliminada");
      setConfirmDel(null);
    } catch (err) {
      toast((err as Error).message, "err");
    } finally {
      setDeleting(false);
    }
  };

  /* ── Sub CRUD ─────────────────────────────────────────────── */
  const handleAddSub = async (catId: number, nombre: string) => {
    const sub = await apiService.createSubcategoria(catId, nombre);
    setSubcategorias(prev => [...prev, sub]);
    onStatsChange?.(categorias.length, subcategorias.length + 1);
    toast("Subcategoría creada ✓");
  };

  const handleEditSub = async (id: number, nombre: string) => {
    const sub = await apiService.updateSubcategoria(id, { nombre });
    setSubcategorias(prev => prev.map(s => s.id === id ? sub : s));
    toast("Subcategoría actualizada ✓");
  };

  const handleDeleteSub = async () => {
    if (!confirmDel) return;
    setDeleting(true);
    try {
      await apiService.deleteSubcategoria(confirmDel.id);
      setSubcategorias(prev => prev.filter(s => s.id !== confirmDel.id));
      toast("Subcategoría eliminada");
      setConfirmDel(null);
    } catch (err) {
      toast((err as Error).message, "err");
    } finally {
      setDeleting(false);
    }
  };

  const handleConfirmDelete = () => {
    if (!confirmDel) return;
    if (confirmDel.type === "categoria") return handleDeleteCat();
    return handleDeleteSub();
  };

  const subsForCat = (catId: number) => subcategorias.filter(s => s.categoria_id === catId);

  return (
    <div style={{ minWidth: 0 }}>
      <style>{RESPONSIVE_CSS}</style>
      <ToastContainer toasts={toasts} />

      {confirmDel && (
        <ConfirmDialog
          mensaje={
            confirmDel.type === "categoria"
              ? `¿Eliminar la categoría "${confirmDel.nombre}" y todas sus subcategorías? Esta acción no se puede deshacer.`
              : `¿Eliminar la subcategoría "${confirmDel.nombre}"?`
          }
          onConfirm={handleConfirmDelete}
          onCancel={() => setConfirmDel(null)}
          loading={deleting}
        />
      )}

      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div>
            <h2 style={{
              fontFamily: "'Bebas Neue', sans-serif", fontSize: 24,
              letterSpacing: "0.08em", color: "var(--text-main)",
              margin: 0, lineHeight: 1,
            }}>
              Categorías
            </h2>
            <p style={{ fontFamily: "'Barlow', sans-serif", fontSize: 11, color: "var(--text-faint)", marginTop: 6 }}>
              {categorias.length} categoría{categorias.length !== 1 ? "s" : ""} · {subcategorias.length} subcategoría{subcategorias.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <SkeletonList count={4} height={44} />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {categorias.map(cat => (
            <CatRow
              key={cat.id}
              cat={cat}
              subcats={subsForCat(cat.id)}
              onEditCat={handleEditCat}
              onDeleteCat={(id, nombre) => setConfirmDel({ type: "categoria", id, nombre })}
              onAddSub={handleAddSub}
              onEditSub={handleEditSub}
              onDeleteSub={(id, nombre) => setConfirmDel({ type: "subcategoria", id, nombre })}
            />
          ))}

          {categorias.length === 0 && !loading && (
            <EmptyState
              title="No hay categorías aún"
              action="Crear primera"
              onAction={() => {}}
            />
          )}

          <div style={{
            marginTop: 8, padding: "12px 14px",
            border: "1px dashed var(--damage-border)",
            borderRadius: 5,
            background: "rgba(201,169,110,0.02)",
          }}>
            <p style={{
              fontFamily: "'Barlow', sans-serif", fontSize: 10, fontWeight: 700,
              letterSpacing: "0.12em", textTransform: "uppercase",
              color: "var(--damage-sand-dk)", opacity: 0.6, margin: "0 0 10px 0",
            }}>
              Nueva categoría
            </p>
            <AddRow
              onAdd={handleAddCat}
              placeholder="Ej: Bolsas, Camisetas, Gorros…"
              adding={addingCat}
            />
          </div>
        </div>
      )}
    </div>
  );
}