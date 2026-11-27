import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Product } from '../models/product';

const PRODUCTS: readonly Product[] = [
  { id: 1, name: 'Camiseta básica de algodón', description: 'Camiseta cómoda para todos los días.', price: 35000, categorySlug: 'ropa', image: 'https://picsum.photos/seed/camiseta/400/300', material: 'Algodón 100%', notes: 'Se recomienda lavar a máquina con agua fría.' },  
  { id: 2, name: 'Chaqueta impermeable', description: 'Ligera y resistente a la lluvia.', price: 129000, categorySlug: 'ropa', image: 'https://picsum.photos/seed/chaqueta/400/300' },
  { id: 3, name: 'Audífonos inalámbricos', description: 'Bluetooth con cancelación de ruido.', price: 189000, categorySlug: 'tecnologia', image: 'https://picsum.photos/seed/audifonos/400/300' },
  { id: 4, name: 'Cargador portátil 10000 mAh', description: 'Carga tu celular varias veces.', price: 79000, categorySlug: 'tecnologia', image: 'https://picsum.photos/seed/cargador/400/300' },
  { id: 5, name: 'Paleta de sombras', description: 'Doce tonos para el día y la noche.', price: 52000, categorySlug: 'maquillaje', image: 'https://picsum.photos/seed/sombras/400/300' },
  { id: 6, name: 'Base líquida mate', description: 'Cobertura media, acabado natural.', price: 48000, categorySlug: 'maquillaje', image: 'https://picsum.photos/seed/base/400/300' },
  { id: 7, name: 'Cama acolchada para perro', description: 'Suave y lavable, talla mediana.', price: 85000, categorySlug: 'mascotas', image: 'https://picsum.photos/seed/cama/400/300' },
  { id: 8, name: 'Rascador para gatos', description: 'Con plataforma y juguete colgante.', price: 96000, categorySlug: 'mascotas', image: 'https://picsum.photos/seed/rascador/400/300' },
];

@Injectable({ providedIn: 'root' })
export class ProductService {
  getByCategory(categorySlug: string): Observable<Product[]> {
    return of(PRODUCTS.filter((p) => p.categorySlug === categorySlug));
  }

  getById(id: number): Observable<Product | undefined> {
    return of(PRODUCTS.find((p) => p.id === id));
  }
}