// types.ts

// ─── IMAGEN ──────────────────────────────────────────────────────────────────

export interface Imagen {
  id: number;
  producto_id: number;
  imagen_path: string;
  url?: string;
  created_at: string;
  updated_at: string;
}

// ─── PRODUCTO ────────────────────────────────────────────────────────────────

export interface Producto {
  id: number;
  categoria: string;
  descripcion: string;
  precio: number;
  imagen_principal: number | null;
  created_at: string;
  updated_at: string;
}

export interface ProductoWithImagenes extends Omit<Producto, 'imagen_principal'> {
  precio: number;
  imagenes?: Imagen[];
  imagen_principal: Imagen | null;
}

// ─── TRABAJO ─────────────────────────────────────────────────────────────────

export interface Trabajo {
  id: number;
  nombre_cliente: string | null;
  descripcion: string | null;
  fecha_inicio: string | null;   // ← NUEVO
  fecha_entrega: string | null;  // ← NUEVO
  subtotal: number;
  descuento: number;
  adicional: number;
  total_final: number;
  pagado: number;
  saldo: number;
  pagado_completo: boolean;
  created_at: string;
  updated_at: string;
}

export interface TrabajoWithRelaciones extends Trabajo {
  productos?: TrabajoProducto[];
  pagos?: Pago[];
}

// ─── TRABAJO PRODUCTO ────────────────────────────────────────────────────────

export interface TrabajoProducto {
  id: number;
  trabajo_id: number;
  producto_id: number;
  cantidad: number;
  precio_unitario: number;
  total_linea: number;
  producto?: ProductoWithImagenes;
  trabajo?: Trabajo;
}

// ─── PAGO ────────────────────────────────────────────────────────────────────

export interface Pago {
  id: number;
  trabajo_id: number;
  monto: number;
  fecha: string;
  metodo: string | null;
  notas: string | null;
  trabajo?: Trabajo;
  created_at: string;
  updated_at: string;
}

// ─── COTIZACION ──────────────────────────────────────────────────────────────

export interface Cotizacion {
  id: number;
  cliente: string;
  descripcion: string | null;
  fecha_inicio: string | null;   // ← NUEVO
  fecha_entrega: string | null;  // ← NUEVO
  subtotal: number;
  descuento: number;
  adicional: number;
  total: number;
  estado: CotizacionEstado;
  created_at: string;
  updated_at: string;
}

export type CotizacionEstado = 'pendiente' | 'aprobada' | 'rechazada' | 'convertida';

export interface CotizacionWithRelaciones extends Cotizacion {
  productos?: CotizacionProducto[];
}

// ─── COTIZACION PRODUCTO ─────────────────────────────────────────────────────

export interface CotizacionProducto {
  id: number;
  cotizacion_id: number;
  producto_id: number;
  cantidad: number;
  precio_unitario: number;
  total_linea: number;
  producto?: ProductoWithImagenes;
  cotizacion?: Cotizacion;
}

// ─── DTOs — PRODUCTO ─────────────────────────────────────────────────────────

export interface CreateProductoDTO {
  categoria: string;
  descripcion: string;
  precio: number;
  imagen_principal?: number | null;
}

export interface UpdateProductoDTO {
  categoria?: string;
  descripcion?: string;
  precio?: number;
  imagen_principal?: number | null;
}

// ─── DTOs — IMAGEN ───────────────────────────────────────────────────────────

export interface CreateImagenDTO {
  producto_id: number;
  imagen: File;
}

export interface UpdateImagenDTO {
  producto_id?: number;
  imagen?: File;
}

// ─── DTOs — TRABAJO ──────────────────────────────────────────────────────────

export interface CreateTrabajoDTO {
  nombre_cliente?: string;               // opcional, según implementación
  descripcion?: string | null;
  fecha_inicio?: string | null;         // ← NUEVO
  fecha_entrega?: string | null;        // ← NUEVO
  descuento?: number;
  adicional?: number;
  productos?: CreateTrabajoProductoInlineDTO[];
}

export interface UpdateTrabajoDTO {
  nombre_cliente?: string | null ;
  descripcion?: string | null;
  fecha_inicio?: string | null;         // ← NUEVO
  fecha_entrega?: string | null;        // ← NUEVO
  descuento?: number;
  adicional?: number;
}

// ─── DTOs — TRABAJO PRODUCTO ─────────────────────────────────────────────────

export interface CreateTrabajoProductoDTO {
  trabajo_id: number;
  producto_id: number;
  cantidad: number;
  precio_unitario?: number;
}

export interface CreateTrabajoProductoInlineDTO {
  producto_id: number;
  cantidad: number;
  precio_unitario?: number;
}

export interface UpdateTrabajoProductoDTO {
  cantidad?: number;
  precio_unitario?: number;
}

// ─── DTOs — PAGO ─────────────────────────────────────────────────────────────

export interface CreatePagoDTO {
  trabajo_id: number;
  monto: number;
  metodo?: string | null;
  notas?: string | null;
}

export interface UpdatePagoDTO {
  monto?: number;
  metodo?: string | null;
  notas?: string | null;
}
export interface CreatePagoResponse {
  pago: Pago;
  saldo: number;
  pagado_completo: boolean;
  trabajo?: Trabajo; // maybe the updated work
}
// ─── DTOs — COTIZACION ───────────────────────────────────────────────────────

export interface CreateCotizacionDTO {
  cliente: string;
  descripcion?: string | null;
  fecha_inicio?: string | null;        // ← NUEVO
  fecha_entrega?: string | null;       // ← NUEVO
  descuento?: number;
  adicional?: number;
  estado?: CotizacionEstado;
  productos?: CreateCotizacionProductoInlineDTO[];
}

export interface UpdateCotizacionDTO {
  cliente?: string;
  descripcion?: string | null;
  fecha_inicio?: string | null;        // ← NUEVO
  fecha_entrega?: string | null;       // ← NUEVO
  descuento?: number;
  adicional?: number;
  estado?: CotizacionEstado;
}

// ─── DTOs — COTIZACION PRODUCTO ──────────────────────────────────────────────

export interface CreateCotizacionProductoDTO {
  cotizacion_id: number;
  producto_id: number;
  cantidad: number;
  precio_unitario?: number;
}

export interface CreateCotizacionProductoInlineDTO {
  producto_id: number;
  cantidad: number;
  precio_unitario?: number;
}

export interface UpdateCotizacionProductoDTO {
  cantidad?: number;
  precio_unitario?: number;
}

// ─── RESPUESTA CONVERSIÓN ────────────────────────────────────────────────────

export interface ConvertirTrabajoResponse {
  trabajo_id: number;
  mensaje?: string;
}
