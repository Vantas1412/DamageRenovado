// types.ts

// ─── TIPOS COMUNES ────────────────────────────────────────────────────────────

export type TipoPrecio = 'unidad' | 'docena' | 'cien';

// ─── CATEGORÍA & SUBCATEGORÍA ─────────────────────────────────────────────────

export interface Categoria {
  id: number;
  nombre: string;
  created_at: string;
  updated_at: string;
}

export interface Subcategoria {
  id: number;
  categoria_id: number;
  nombre: string;
  created_at: string;
  updated_at: string;
  categoria?: Categoria;          // cuando se carga la relación
}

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
  categoria_id: number;
  subcategoria_id: number | null;
  descripcion: string;
  precio_unidad: number | null;
  precio_docena: number | null;
  precio_cien: number | null;
  imagen_principal: number | null;
  activo: boolean;                // añadido (soft delete)
  created_at: string;
  updated_at: string;

  // Relaciones opcionales (cuando se incluyen con ->with())
  categoria?: Categoria;
  subcategoria?: Subcategoria | null;
  imagenes?: Imagen[];

  // Solo presente en show() o cuando se solicita explícitamente
  precios_disponibles?: Record<TipoPrecio, number>;
}

export interface ProductoWithImagenes extends Omit<Producto, 'imagen_principal'> {
  imagen_principal: Imagen | null; // objeto completo
}

// ─── TRABAJO ─────────────────────────────────────────────────────────────────

export interface Trabajo {
  id: number;
  nombre_cliente: string | null;
  descripcion: string | null;
  fecha_inicio: string | null;
  fecha_entrega: string | null;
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
  tipo_precio: TipoPrecio;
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
  fecha_inicio: string | null;
  fecha_entrega: string | null;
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
  tipo_precio: TipoPrecio;
  precio_unitario: number;
  total_linea: number;
  producto?: ProductoWithImagenes;
  cotizacion?: Cotizacion;
}

// ─── DTOs — PRODUCTO ─────────────────────────────────────────────────────────

export interface CreateProductoDTO {
  categoria_id: number;               // antes era categoria: string
  subcategoria_id?: number | null;    // nuevo, opcional
  descripcion: string;
  precio_unidad?: number | null;
  precio_docena?: number | null;
  precio_cien?: number | null;
  imagen_principal?: number | null;
}

export interface UpdateProductoDTO {
  categoria_id?: number;
  subcategoria_id?: number | null;
  descripcion?: string;
  precio_unidad?: number | null;
  precio_docena?: number | null;
  precio_cien?: number | null;
  imagen_principal?: number | null;
  activo?: boolean;                   // por si se quiere activar/desactivar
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
  nombre_cliente?: string;
  descripcion?: string | null;
  fecha_inicio?: string | null;
  fecha_entrega?: string | null;
  descuento?: number;
  adicional?: number;
  productos?: CreateTrabajoProductoInlineDTO[];
}

export interface UpdateTrabajoDTO {
  nombre_cliente?: string | null;
  descripcion?: string | null;
  fecha_inicio?: string | null;
  fecha_entrega?: string | null;
  descuento?: number;
  adicional?: number;
}

// ─── DTOs — TRABAJO PRODUCTO ─────────────────────────────────────────────────

export interface CreateTrabajoProductoDTO {
  trabajo_id: number;
  producto_id: number;
  cantidad: number;
  tipo_precio: TipoPrecio;
  precio_unitario?: number;
}

export interface CreateTrabajoProductoInlineDTO {
  producto_id: number;
  cantidad: number;
  tipo_precio: TipoPrecio;
  precio_unitario?: number;
}

export interface UpdateTrabajoProductoDTO {
  cantidad?: number;
  tipo_precio?: TipoPrecio;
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
  trabajo?: Trabajo;
}

// ─── DTOs — COTIZACION ───────────────────────────────────────────────────────

export interface CreateCotizacionDTO {
  cliente: string;
  descripcion?: string | null;
  fecha_inicio?: string | null;
  fecha_entrega?: string | null;
  descuento?: number;
  adicional?: number;
  estado?: CotizacionEstado;
  productos?: CreateCotizacionProductoInlineDTO[];
}

export interface UpdateCotizacionDTO {
  cliente?: string;
  descripcion?: string | null;
  fecha_inicio?: string | null;
  fecha_entrega?: string | null;
  descuento?: number;
  adicional?: number;
  estado?: CotizacionEstado;
}

// ─── DTOs — COTIZACION PRODUCTO ──────────────────────────────────────────────

export interface CreateCotizacionProductoDTO {
  cotizacion_id: number;
  producto_id: number;
  cantidad: number;
  tipo_precio: TipoPrecio;
  precio_unitario?: number;
}

export interface CreateCotizacionProductoInlineDTO {
  producto_id: number;
  cantidad: number;
  tipo_precio: TipoPrecio;
  precio_unitario?: number;
}

export interface UpdateCotizacionProductoDTO {
  cantidad?: number;
  tipo_precio?: TipoPrecio;
  precio_unitario?: number;
}

// ─── RESPUESTA CONVERSIÓN ────────────────────────────────────────────────────

export interface ConvertirTrabajoResponse {
  trabajo_id: number;
  mensaje?: string;
}