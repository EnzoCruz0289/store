import { Injectable, inject } from '@angular/core';
import { Observable, catchError, from, map, of } from 'rxjs';
import { Product } from '../models/product';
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
  };
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly supabase = inject(SupabaseService).client;

  getByCategory(categorySlug: string): Observable<Product[]> {
    return from(
      this.supabase
        .from('products')
        .select('*')
        .eq('category_slug', categorySlug)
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
    return from(this.supabase.from('products').select('*').eq('id', id).maybeSingle()).pipe(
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