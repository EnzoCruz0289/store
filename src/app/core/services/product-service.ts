import { Injectable, inject } from '@angular/core';
import { Observable, catchError, from, map, of } from 'rxjs';
import { Product, ProductInput } from '../models/product';
import { SupabaseService } from './supabase-service';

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

  getByCategory(categorySlug: string): Observable<Product[]> {
    return from(
      this.supabase
        .from('products')
        .select('*')
        .eq('category_slug', categorySlug)
        .eq('visible', true)
        .order('id'),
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