import { Injectable, inject } from '@angular/core';
import { SupabaseService } from './supabase-service';

const BUCKET = 'product-images';

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

@Injectable({ providedIn: 'root' })
export class ProductImageService {
  private readonly storage = inject(SupabaseService).client.storage;

  async upload(file: File): Promise<string> {
    const extension = EXTENSIONS[file.type] ?? 'webp';
    const path = `${crypto.randomUUID()}.${extension}`;

    const { error } = await this.storage.from(BUCKET).upload(path, file, {
      contentType: file.type,
      cacheControl: '31536000',
      upsert: false,
    });
    if (error) {
      throw error;
    }

    return this.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }

  async remove(publicUrl: string): Promise<void> {
    const marker = `/${BUCKET}/`;
    const index = publicUrl.indexOf(marker);
    if (index === -1) {
      return;
    }

    const path = publicUrl.slice(index + marker.length);
    const { error } = await this.storage.from(BUCKET).remove([path]);
    if (error) {
      console.warn('No se pudo borrar la imagen', error);
    }
  }
}