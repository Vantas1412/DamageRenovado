// src/services/apiService.ts
import type {
  Imagen,
  Categoria,
  Subcategoria,
  ProductoWithImagenes,
  Trabajo,
  TrabajoWithRelaciones,
  TrabajoProducto,
  Pago,
  Cotizacion,
  CotizacionWithRelaciones,
  CotizacionProducto,
  CreateProductoDTO,
  UpdateProductoDTO,
  CreateTrabajoDTO,
  UpdateTrabajoDTO,
  CreateTrabajoProductoDTO,
  UpdateTrabajoProductoDTO,
  CreatePagoDTO,
  UpdatePagoDTO,
  CreateCotizacionDTO,
  UpdateCotizacionDTO,
  CreateCotizacionProductoDTO,
  UpdateCotizacionProductoDTO,
  CreatePagoResponse,
  ConvertirTrabajoResponse,
  TipoPrecio,
} from '../types/types';

// Lee la URL base desde la variable de entorno VITE_API_URL
const API_BASE_URL = import.meta.env.VITE_API_URL as string;

if (!API_BASE_URL) {
  console.warn('[apiService] VITE_API_URL no está definida. Agrega VITE_API_URL en tu archivo .env');
}

async function extractError(response: Response): Promise<string> {
  try {
    const body = await response.json();
    if (body.errors) {
      return Object.values(body.errors as Record<string, string[]>).flat().join(', ');
    }
    return body.error || body.message || `Error ${response.status}: ${response.statusText}`;
  } catch {
    return `Error ${response.status}: ${response.statusText}`;
  }
}

class ApiService {
  private getToken(): string | null {
    return localStorage.getItem('token');
  }
  private setToken(token: string): void {
    localStorage.setItem('token', token);
  }
  private clearToken(): void {
    localStorage.removeItem('token');
  }

  async login(name: string, password: string): Promise<{ user: any; token: string }> {
    const response = await fetch(`${API_BASE_URL}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ name, password }),
    });
    if (!response.ok) throw new Error(await extractError(response));
    const data = await response.json();
    this.setToken(data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    return data;
  }

  async logout(): Promise<void> {
    try {
      await this.request<{ message: string }>('/api/logout', { method: 'POST' });
    } catch {
      // ignorar errores de logout
    } finally {
      this.clearToken();
      localStorage.removeItem('user');
    }
  }

  async getAuthenticatedUser(): Promise<any | null> {
    const token = this.getToken();
    if (!token) return null;
    try {
      const user = await this.request<any>('/api/user');
      localStorage.setItem('user', JSON.stringify(user));
      return user;
    } catch {
      this.clearToken();
      localStorage.removeItem('user');
      return null;
    }
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(options.headers as Record<string, string> ?? {}),
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const response = await fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers });
    if (!response.ok) throw new Error(await extractError(response));
    return response.json();
  }

  private async fetchFormData<T>(endpoint: string, formData: FormData, method: 'POST' | 'PUT' = 'POST'): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = { 'Accept': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    // Para simular PUT con FormData (si el backend usa _method)
    if (method === 'PUT') {
      formData.append('_method', 'PUT');
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: method === 'PUT' ? 'POST' : method,
      headers,
      body: formData,
    });
    if (!response.ok) throw new Error(await extractError(response));
    return response.json();
  }

  // ─── CATEGORÍAS ────────────────────────────────────────────────────────

  async getCategorias(): Promise<Categoria[]> {
    return this.request('/api/categorias');
  }

  async getCategoria(id: number): Promise<Categoria> {
    return this.request(`/api/categorias/${id}`);
  }

  async createCategoria(nombre: string): Promise<Categoria> {
    return this.request('/api/categorias', {
      method: 'POST',
      body: JSON.stringify({ nombre }),
    });
  }

  async updateCategoria(id: number, nombre: string): Promise<Categoria> {
    return this.request(`/api/categorias/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ nombre }),
    });
  }

  async deleteCategoria(id: number): Promise<{ mensaje: string }> {
    return this.request(`/api/categorias/${id}`, { method: 'DELETE' });
  }

  // ─── SUBCATEGORÍAS ─────────────────────────────────────────────────────

  async getSubcategorias(categoriaId?: number): Promise<Subcategoria[]> {
    const query = categoriaId ? `?categoria_id=${categoriaId}` : '';
    return this.request(`/api/subcategorias${query}`);
  }

  async getSubcategoria(id: number): Promise<Subcategoria> {
    return this.request(`/api/subcategorias/${id}`);
  }

  async createSubcategoria(categoriaId: number, nombre: string): Promise<Subcategoria> {
    return this.request('/api/subcategorias', {
      method: 'POST',
      body: JSON.stringify({ categoria_id: categoriaId, nombre }),
    });
  }

  async updateSubcategoria(id: number, data: { categoria_id?: number; nombre?: string }): Promise<Subcategoria> {
    return this.request(`/api/subcategorias/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteSubcategoria(id: number): Promise<{ mensaje: string }> {
    return this.request(`/api/subcategorias/${id}`, { method: 'DELETE' });
  }

  // ─── PRODUCTOS ─────────────────────────────────────────────────────────

  async getProductos(): Promise<ProductoWithImagenes[]> {
    // El backend devuelve los productos con las relaciones cargadas.
    const productos = await this.request<ProductoWithImagenes[]>('/api/productos');
    return productos;
  }

  async getProducto(id: number): Promise<ProductoWithImagenes> {
    return this.request(`/api/productos/${id}`);
  }

  async buscarProductos(termino: string): Promise<ProductoWithImagenes[]> {
    // El backend espera ?q= en la ruta /api/productos/buscar
    return this.request(`/api/productos/buscar?q=${encodeURIComponent(termino)}`);
  }

  async createProducto(dto: CreateProductoDTO): Promise<ProductoWithImagenes> {
    // El controlador devuelve el producto recién creado directamente (no envuelto)
    return this.request<ProductoWithImagenes>('/api/productos', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  async updateProducto(id: number, dto: UpdateProductoDTO): Promise<ProductoWithImagenes> {
    // El controlador devuelve el producto actualizado directamente
    return this.request<ProductoWithImagenes>(`/api/productos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    });
  }

  async deleteProducto(id: number): Promise<{ mensaje: string }> {
    return this.request(`/api/productos/${id}`, { method: 'DELETE' });
  }

  async setImagenPrincipal(productoId: number, imagenId: number | null): Promise<ProductoWithImagenes> {
    return this.updateProducto(productoId, { imagen_principal: imagenId });
  }

  async getPreciosDisponibles(productoId: number): Promise<{ producto: string; precios: Record<TipoPrecio, number> }> {
    return this.request(`/api/productos/${productoId}/precios-disponibles`);
  }

  async calcularPrecio(
    productoId: number,
    cantidad: number,
    tipo: TipoPrecio,
  ): Promise<{
    producto: string;
    tipo: TipoPrecio;
    cantidad: number;
    precio_unitario: number;
    total: number;
  }> {
    return this.request(`/api/productos/${productoId}/calcular-precio`, {
      method: 'POST',
      body: JSON.stringify({ cantidad, tipo }),
    });
  }

  // ─── IMÁGENES ──────────────────────────────────────────────────────────

  async getImagenes(): Promise<Imagen[]> {
    return this.request('/api/imagenes');
  }

  async getImagen(id: number): Promise<Imagen> {
    return this.request(`/api/imagenes/${id}`);
  }

  async getImagenesByProducto(productoId: number): Promise<Imagen[]> {
    const todas = await this.getImagenes();
    return todas.filter(img => img.producto_id === productoId);
  }

  async createImagen(formData: FormData): Promise<Imagen> {
    return this.fetchFormData('/api/imagenes', formData, 'POST');
  }

  async updateImagen(id: number, formData: FormData): Promise<Imagen> {
    return this.fetchFormData(`/api/imagenes/${id}`, formData, 'PUT');
  }

  async deleteImagen(id: number): Promise<{ mensaje: string }> {
    return this.request(`/api/imagenes/${id}`, { method: 'DELETE' });
  }

  // ─── TRABAJOS ──────────────────────────────────────────────────────────

  async getTrabajos(): Promise<TrabajoWithRelaciones[]> {
    return this.request('/api/trabajos');
  }

  async getTrabajo(id: number): Promise<TrabajoWithRelaciones> {
    return this.request(`/api/trabajos/${id}`);
  }

  async createTrabajo(dto: CreateTrabajoDTO): Promise<TrabajoWithRelaciones> {
    return this.request('/api/trabajos', { method: 'POST', body: JSON.stringify(dto) });
  }

  async updateTrabajo(id: number, dto: UpdateTrabajoDTO): Promise<TrabajoWithRelaciones> {
    return this.request(`/api/trabajos/${id}`, { method: 'PUT', body: JSON.stringify(dto) });
  }

  async deleteTrabajo(id: number): Promise<{ mensaje: string }> {
    return this.request(`/api/trabajos/${id}`, { method: 'DELETE' });
  }

  // ─── TRABAJO PRODUCTOS ─────────────────────────────────────────────────

  async getTrabajoProductos(): Promise<TrabajoProducto[]> {
    return this.request('/api/trabajo-productos');
  }

  async getTrabajoProducto(id: number): Promise<TrabajoProducto> {
    return this.request(`/api/trabajo-productos/${id}`);
  }

  async addProductoATrabajo(dto: CreateTrabajoProductoDTO): Promise<TrabajoProducto> {
    return this.request('/api/trabajo-productos', { method: 'POST', body: JSON.stringify(dto) });
  }

  async updateTrabajoProducto(id: number, dto: UpdateTrabajoProductoDTO): Promise<TrabajoProducto> {
    return this.request(`/api/trabajo-productos/${id}`, { method: 'PUT', body: JSON.stringify(dto) });
  }

  async removeProductoDeTrabajo(id: number): Promise<{ mensaje: string }> {
    return this.request(`/api/trabajo-productos/${id}`, { method: 'DELETE' });
  }

  async cambiarTipoPrecioTrabajoProducto(id: number, tipo_precio: TipoPrecio): Promise<TrabajoProducto> {
    return this.request(`/api/trabajo-productos/${id}/cambiar-tipo-precio`, {
      method: 'PUT',
      body: JSON.stringify({ tipo_precio }),
    });
  }

  // ─── PAGOS ─────────────────────────────────────────────────────────────

  async getPagos(): Promise<Pago[]> {
    return this.request('/api/pagos');
  }

  async getPago(id: number): Promise<Pago> {
    return this.request(`/api/pagos/${id}`);
  }

  async createPago(dto: CreatePagoDTO): Promise<CreatePagoResponse> {
    return this.request('/api/pagos', { method: 'POST', body: JSON.stringify(dto) });
  }

  async updatePago(id: number, dto: UpdatePagoDTO): Promise<Pago> {
    return this.request(`/api/pagos/${id}`, { method: 'PUT', body: JSON.stringify(dto) });
  }

  async deletePago(id: number): Promise<{ mensaje: string }> {
    return this.request(`/api/pagos/${id}`, { method: 'DELETE' });
  }

  // ─── COTIZACIONES ──────────────────────────────────────────────────────

  async getCotizaciones(): Promise<CotizacionWithRelaciones[]> {
    return this.request('/api/cotizaciones');
  }

  async getCotizacion(id: number): Promise<CotizacionWithRelaciones> {
    return this.request(`/api/cotizaciones/${id}`);
  }

  async createCotizacion(dto: CreateCotizacionDTO): Promise<CotizacionWithRelaciones> {
    return this.request('/api/cotizaciones', { method: 'POST', body: JSON.stringify(dto) });
  }

  async updateCotizacion(id: number, dto: UpdateCotizacionDTO): Promise<CotizacionWithRelaciones> {
    return this.request(`/api/cotizaciones/${id}`, { method: 'PUT', body: JSON.stringify(dto) });
  }

  async deleteCotizacion(id: number): Promise<{ mensaje: string }> {
    return this.request(`/api/cotizaciones/${id}`, { method: 'DELETE' });
  }

  async convertirCotizacionATrabajo(cotizacionId: number): Promise<ConvertirTrabajoResponse> {
    return this.request(`/api/cotizaciones/${cotizacionId}/convertir-trabajo`, { method: 'POST' });
  }

  // ─── COTIZACIÓN PRODUCTOS ──────────────────────────────────────────────

  async getCotizacionProductos(): Promise<CotizacionProducto[]> {
    return this.request('/api/cotizacion-productos');
  }

  async getCotizacionProducto(id: number): Promise<CotizacionProducto> {
    return this.request(`/api/cotizacion-productos/${id}`);
  }

  async addProductoACotizacion(dto: CreateCotizacionProductoDTO): Promise<CotizacionProducto> {
    return this.request('/api/cotizacion-productos', { method: 'POST', body: JSON.stringify(dto) });
  }

  async updateCotizacionProducto(id: number, dto: UpdateCotizacionProductoDTO): Promise<CotizacionProducto> {
    return this.request(`/api/cotizacion-productos/${id}`, { method: 'PUT', body: JSON.stringify(dto) });
  }

  async removeProductoDeCotizacion(id: number): Promise<{ mensaje: string }> {
    return this.request(`/api/cotizacion-productos/${id}`, { method: 'DELETE' });
  }

  async cambiarTipoPrecioCotizacionProducto(id: number, tipo_precio: TipoPrecio): Promise<CotizacionProducto> {
    return this.request(`/api/cotizacion-productos/${id}/cambiar-tipo-precio`, {
      method: 'PUT',
      body: JSON.stringify({ tipo_precio }),
    });
  }
}

export const apiService = new ApiService();