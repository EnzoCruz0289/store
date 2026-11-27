export interface Category {
  slug: string;
  name: string;
}

export const CATEGORIES: readonly Category[] = [
  { slug: 'ropa', name: 'Ropa' },
  { slug: 'tecnologia', name: 'Tecnología' },
  { slug: 'maquillaje', name: 'Maquillaje' },
  { slug: 'mascotas', name: 'Mascotas' },
  { slug: 'motos', name: 'Motos' },

];