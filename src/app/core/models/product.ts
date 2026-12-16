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