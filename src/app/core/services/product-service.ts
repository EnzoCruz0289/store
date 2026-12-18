import { Injectable, inject } from '@angular/core';
import { Observable, catchError, from, map, of } from 'rxjs';
import { Product, ProductInput } from '../models/product';
import { SupabaseService } from './supabase-service';
import { ProductPage, ProductQuery } from '../models/product';

interface ProductRow {
  id: number;
  name: string;
  description: string;
  price: number;
  category_slug: string;
  image_url: string;
  material: string | null;
  notes: string | null;
  stock: number;
  visible: boolean;
}

function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    price: row.price,
    categorySlug: row.category_slug,
    image: row.image_url,
    material: row.material ?? undefined,
    notes: row.notes ?? undefined,
    stock: row.stock,
    visible: row.visible,
  };
}

function toRow(input: ProductInput) {
  return {
    name: input.name,
    description: input.description,
    price: input.price,
    category_slug: input.categorySlug,
    image_url: input.image,
    material: input.material ?? null,
    notes: input.notes ?? null,
    stock: input.stock,
    visible: input.visible,
  };
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly supabase = inject(SupabaseService).client;

  getAll(): Observable<Product[]> {
    return from(
      this.supabase.from('products').select('*').order('id', { ascending: false }),
    ).pipe(
      map(({ data, error }) => {
        if (error) throw error;
        return (data as ProductRow[]).map(toProduct);
      }),
      catchError((error) => {
        console.error('No se pudieron cargar los productos', error);
        return of([]);
      }),
    );
  }
    search(query: ProductQuery): Observable<ProductPage> {
    const start = (query.page - 1) * query.pageSize;
    const end = start + query.pageSize - 1;

    let request = this.supabase
      .from('products')
      .select('*', { count: 'exact' })
      .eq('visible', true); // aunque RLS ya oculta, el admin vería todo: lo exigimos aquí también

    if (query.categorySlug) {
      request = request.eq('category_slug', query.categorySlug);
    }
    if (query.inStockOnly) {
      request = request.gt('stock', 0);
    }
    if (query.minPrice !== undefined) {
      request = request.gte('price', query.minPrice);
    }
    if (query.maxPrice !== undefined) {
      request = request.lte('price', query.maxPrice);
    }

    // Cada palabra debe aparecer en el nombre O en la descripción.
    // Varias palabras = varios .or() encadenados (se espera AND: ver prueba 3).
    for (const word of this.searchWords(query.search)) {
      request = request.or(`name.ilike.%${word}%,description.ilike.%${word}%`);
    }

    // Orden estable: el segundo order('id') desempata, así un producto
    // no aparece repetido ni se pierde entre páginas.
    const sorted =
      query.sort === 'precio-asc'
        ? request.order('price', { ascending: true })
        : query.sort === 'precio-desc'
          ? request.order('price', { ascending: false })
          : query.sort === 'nombre'
            ? request.order('name', { ascending: true })
            : request.order('created_at', { ascending: false });

        return from(sorted.order('id').range(start, end)).pipe(
      map(({ data, error, count }) => {
        if (error) throw error;
        return {
          items: ((data ?? []) as ProductRow[]).map(toProduct),
          total: count ?? 0,
          failed: false,
        };
      }),
      catchError(() => of({ items: [], total: 0, failed: true })),
    );
  }

  /** Limpia el texto del usuario antes de meterlo en un filtro .or() */
  private searchWords(text: string | undefined): string[] {
    if (!text) return [];
    return text
      .replace(/[,()"\\%_*]/g, ' ') // caracteres con significado especial
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 50)
      .split(' ')
      .filter(Boolean)
      .slice(0, 5);
  }

  getById(id: number): Observable<Product | undefined> {
    return this.fetchOne(id, true);
  }

  getByIdAdmin(id: number): Observable<Product | undefined> {
    return this.fetchOne(id, false);
  }

  async create(input: ProductInput): Promise<Product> {
    const { data, error } = await this.supabase
      .from('products')
      .insert(toRow(input))
      .select()
      .single();
    if (error) throw error;
    return toProduct(data as ProductRow);
  }

  async update(id: number, input: ProductInput): Promise<Product> {
    const { data, error } = await this.supabase
      .from('products')
      .update(toRow(input))
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return toProduct(data as ProductRow);
  }

  async setVisible(id: number, visible: boolean): Promise<void> {
    const { data, error } = await this.supabase
      .from('products')
      .update({ visible })
      .eq('id', id)
      .select('id');
    if (error) throw error;
    if (!data || data.length === 0) {
      throw new Error('No se actualizó ninguna fila.');
    }
  }

  async delete(id: number): Promise<void> {
    const { data, error } = await this.supabase
      .from('products')
      .delete()
      .eq('id', id)
      .select('id');
    if (error) throw error;
    if (!data || data.length === 0) {
      throw new Error('No se eliminó ninguna fila.');
    }
  }

  private fetchOne(id: number, onlyVisible: boolean): Observable<Product | undefined> {
    let query = this.supabase.from('products').select('*').eq('id', id);
    if (onlyVisible) {
      query = query.eq('visible', true);
    }
    return from(query.maybeSingle()).pipe(
      map(({ data, error }) => {
        if (error) throw error;
        return data ? toProduct(data as ProductRow) : undefined;
      }),
      catchError((error) => {
        console.error('No se pudo cargar el producto', error);
        return of(undefined);
      }),
    );
  }
}