export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  categorySlug: string;
  image: string;
  material?: string;
  notes?: string;
  stock: number;
  visible: boolean;
}

export type ProductInput = Omit<Product, 'id'>;
export type ProductSort = 'recientes' | 'precio-asc' | 'precio-desc' | 'nombre';

export const PRODUCT_SORT_LABELS: Record<ProductSort, string> = {
  recientes: 'Más recientes',
  'precio-asc': 'Precio: menor a mayor',
  'precio-desc': 'Precio: mayor a menor',
  nombre: 'Nombre (A-Z)',
};

/** Todo lo que el catálogo le puede pedir al servicio. */
export interface ProductQuery {
  categorySlug?: string;
  search?: string;
  sort: ProductSort;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly: boolean;
  page: number; // empieza en 1
  pageSize: number;
}

/** Una página de resultados. `failed` distingue "no hay productos" de "hubo un error". */
export interface ProductPage {
  items: Product[];
  total: number;
  failed: boolean;
}