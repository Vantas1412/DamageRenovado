// apiService.ts
import type {
  // Entidades
  Imagen,
  ProductoWithImagenes,
  Trabajo,
  TrabajoWithRelaciones,
  TrabajoProducto,
  Pago,
  Cotizacion,
  CotizacionWithRelaciones,
  CotizacionProducto,
  // DTOs — Producto
  CreateProductoDTO,
  UpdateProductoDTO,
  // DTOs — Trabajo (ya incluyen nombre_cliente, fecha_inicio, fecha_entrega)
  CreateTrabajoDTO,
  UpdateTrabajoDTO,
  // DTOs — TrabajoProducto
  CreateTrabajoProductoDTO,
  UpdateTrabajoProductoDTO,
  // DTOs — Pago
  CreatePagoDTO,
  UpdatePagoDTO,
  // DTOs — Cotizacion (ya incluyen fecha_inicio, fecha_entrega)
  CreateCotizacionDTO,
  UpdateCotizacionDTO,
  // DTOs — CotizacionProducto
  CreateCotizacionProductoDTO,
  UpdateCotizacionProductoDTO,
  // Respuestas especiales
  CreatePagoResponse,
  ConvertirTrabajoResponse,
} from '../types/types';

const API_BASE_URL = 'http://localhost:8000';

// ─── EXTRACTOR DE ERRORES ────────────────────────────────────────────────────

async function extractError(response: Response): Promise<string> {
  try {
    const body = await response.json();
    if (body.errors) {
      return Object.values(body.errors as Record<string, string[]>)
        .flat()
        .join(', ');
    }
    return body.error || body.message || `Error ${response.status}: ${response.statusText}`;
  } catch {
    return `Error ${response.status}: ${response.statusText}`;
  }
}

// ─── CLASE PRINCIPAL ─────────────────────────────────────────────────────────

class ApiService {

  // ── Helpers ────────────────────────────────────────────────────────────────

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) throw new Error(await extractError(response));

    return response.json();
  }

  private async fetchFormData<T>(
    endpoint: string,
    formData: FormData,
    method: 'POST' | 'PUT' = 'POST'
  ): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers: { 'Accept': 'application/json' },
      body: formData,
    });

    if (!response.ok) throw new Error(await extractError(response));

    return response.json();
  }

  // ── PRODUCTOS ──────────────────────────────────────────────────────────────

  async getProductos(): Promise<ProductoWithImagenes[]> {
    return this.request<ProductoWithImagenes[]>('/api/productos');
  }

  async getProducto(id: number): Promise<ProductoWithImagenes> {
    return this.request<ProductoWithImagenes>(`/api/productos/${id}`);
  }

  async buscarProductos(termino: string): Promise<ProductoWithImagenes[]> {
    return this.request<ProductoWithImagenes[]>(
      `/api/productos/buscar?q=${encodeURIComponent(termino)}`
    );
  }

  async createProducto(dto: CreateProductoDTO): Promise<ProductoWithImagenes> {
    const data = await this.request<{ producto: ProductoWithImagenes }>('/api/productos', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
    return data.producto ?? (data as unknown as ProductoWithImagenes);
  }

  async updateProducto(id: number, dto: UpdateProductoDTO): Promise<ProductoWithImagenes> {
    const data = await this.request<{ producto: ProductoWithImagenes }>(`/api/productos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    });
    return data.producto ?? (data as unknown as ProductoWithImagenes);
  }

  async deleteProducto(id: number): Promise<{ mensaje: string }> {
    return this.request<{ mensaje: string }>(`/api/productos/${id}`, { method: 'DELETE' });
  }

  async setImagenPrincipal(productoId: number, imagenId: number | null): Promise<ProductoWithImagenes> {
    return this.updateProducto(productoId, { imagen_principal: imagenId });
  }

  // ── IMÁGENES ───────────────────────────────────────────────────────────────

  async getImagenes(): Promise<Imagen[]> {
    return this.request<Imagen[]>('/api/imagenes');
  }

  async getImagen(id: number): Promise<Imagen> {
    return this.request<Imagen>(`/api/imagenes/${id}`);
  }

  async getImagenesByProducto(productoId: number): Promise<Imagen[]> {
    const imagenes = await this.getImagenes();
    return imagenes.filter(img => img.producto_id === productoId);
  }

  async createImagen(formData: FormData): Promise<Imagen> {
    return this.fetchFormData<Imagen>('/api/imagenes', formData, 'POST');
  }

  async updateImagen(id: number, formData: FormData): Promise<Imagen> {
    formData.set('_method', 'PUT');
    return this.fetchFormData<Imagen>(`/api/imagenes/${id}`, formData, 'POST');
  }

  async deleteImagen(id: number): Promise<{ mensaje: string }> {
    return this.request<{ mensaje: string }>(`/api/imagenes/${id}`, { method: 'DELETE' });
  }

  // ── TRABAJOS ───────────────────────────────────────────────────────────────

  async getTrabajos(): Promise<TrabajoWithRelaciones[]> {
    return this.request<TrabajoWithRelaciones[]>('/api/trabajos');
  }

  async getTrabajo(id: number): Promise<TrabajoWithRelaciones> {
    return this.request<TrabajoWithRelaciones>(`/api/trabajos/${id}`);
  }

  /**
   * Crea un trabajo. Acepta todos los campos del DTO (incluye nombre_cliente,
   * fecha_inicio, fecha_entrega).
   */
  async createTrabajo(dto: CreateTrabajoDTO): Promise<TrabajoWithRelaciones> {
    return this.request<TrabajoWithRelaciones>('/api/trabajos', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  /**
   * Actualiza un trabajo. Acepta todos los campos del DTO (incluye nombre_cliente,
   * fecha_inicio, fecha_entrega).
   */
  async updateTrabajo(id: number, dto: UpdateTrabajoDTO): Promise<TrabajoWithRelaciones> {
    return this.request<TrabajoWithRelaciones>(`/api/trabajos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    });
  }

  /** Elimina un trabajo (hard delete) */
  async deleteTrabajo(id: number): Promise<{ mensaje: string }> {
    return this.request<{ mensaje: string }>(`/api/trabajos/${id}`, { method: 'DELETE' });
  }

  // ── TRABAJO PRODUCTOS ──────────────────────────────────────────────────────

  async getTrabajoProductos(): Promise<TrabajoProducto[]> {
    return this.request<TrabajoProducto[]>('/api/trabajo-productos');
  }

  async getTrabajoProducto(id: number): Promise<TrabajoProducto> {
    return this.request<TrabajoProducto>(`/api/trabajo-productos/${id}`);
  }

  async addProductoATrabajo(dto: CreateTrabajoProductoDTO): Promise<TrabajoProducto> {
    return this.request<TrabajoProducto>('/api/trabajo-productos', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  async updateTrabajoProducto(id: number, dto: UpdateTrabajoProductoDTO): Promise<TrabajoProducto> {
    return this.request<TrabajoProducto>(`/api/trabajo-productos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    });
  }

  async removeProductoDeTrabajo(id: number): Promise<{ mensaje: string }> {
    return this.request<{ mensaje: string }>(`/api/trabajo-productos/${id}`, { method: 'DELETE' });
  }

  // ── PAGOS ──────────────────────────────────────────────────────────────────

  async getPagos(): Promise<Pago[]> {
    return this.request<Pago[]>('/api/pagos');
  }

  async getPago(id: number): Promise<Pago> {
    return this.request<Pago>(`/api/pagos/${id}`);
  }

  /**
   * Registra un pago. Retorna el pago creado, saldo y estado de pago completo.
   */
  async createPago(dto: CreatePagoDTO): Promise<CreatePagoResponse> {
    return this.request<CreatePagoResponse>('/api/pagos', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  async updatePago(id: number, dto: UpdatePagoDTO): Promise<Pago> {
    return this.request<Pago>(`/api/pagos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    });
  }

  async deletePago(id: number): Promise<{ mensaje: string }> {
    return this.request<{ mensaje: string }>(`/api/pagos/${id}`, { method: 'DELETE' });
  }

  // ── COTIZACIONES ───────────────────────────────────────────────────────────

  async getCotizaciones(): Promise<CotizacionWithRelaciones[]> {
    return this.request<CotizacionWithRelaciones[]>('/api/cotizaciones');
  }

  async getCotizacion(id: number): Promise<CotizacionWithRelaciones> {
    return this.request<CotizacionWithRelaciones>(`/api/cotizaciones/${id}`);
  }

  /**
   * Crea una cotización. Acepta los campos del DTO, incluyendo fecha_inicio y fecha_entrega.
   */
  async createCotizacion(dto: CreateCotizacionDTO): Promise<CotizacionWithRelaciones> {
    return this.request<CotizacionWithRelaciones>('/api/cotizaciones', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  /**
   * Actualiza una cotización. Acepta los campos del DTO, incluyendo fecha_inicio y fecha_entrega.
   */
  async updateCotizacion(id: number, dto: UpdateCotizacionDTO): Promise<CotizacionWithRelaciones> {
    return this.request<CotizacionWithRelaciones>(`/api/cotizaciones/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    });
  }

  async deleteCotizacion(id: number): Promise<{ mensaje: string }> {
    return this.request<{ mensaje: string }>(`/api/cotizaciones/${id}`, { method: 'DELETE' });
  }

  /**
   * Convierte una cotización en un trabajo. El backend copia automáticamente
   * cliente, fechas y productos. No es necesario enviar datos adicionales.
   */
  async convertirCotizacionATrabajo(cotizacionId: number): Promise<ConvertirTrabajoResponse> {
    return this.request<ConvertirTrabajoResponse>(
      `/api/cotizaciones/${cotizacionId}/convertir-trabajo`,
      { method: 'POST' }
    );
  }

  // ── COTIZACION PRODUCTOS ───────────────────────────────────────────────────

  async getCotizacionProductos(): Promise<CotizacionProducto[]> {
    return this.request<CotizacionProducto[]>('/api/cotizacion-productos');
  }

  async getCotizacionProducto(id: number): Promise<CotizacionProducto> {
    return this.request<CotizacionProducto>(`/api/cotizacion-productos/${id}`);
  }

  async addProductoACotizacion(dto: CreateCotizacionProductoDTO): Promise<CotizacionProducto> {
    return this.request<CotizacionProducto>('/api/cotizacion-productos', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  async updateCotizacionProducto(id: number, dto: UpdateCotizacionProductoDTO): Promise<CotizacionProducto> {
    return this.request<CotizacionProducto>(`/api/cotizacion-productos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    });
  }

  async removeProductoDeCotizacion(id: number): Promise<{ mensaje: string }> {
    return this.request<{ mensaje: string }>(`/api/cotizacion-productos/${id}`, { method: 'DELETE' });
  }
}


export const apiService = new ApiService();