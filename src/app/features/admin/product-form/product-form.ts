import {
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { CATEGORIES } from '../../../core/config/categories';
import { ProductInput } from '../../../core/models/product';
import { ProductImageService } from '../../../core/services/product-image-service';
import { ProductService } from '../../../core/services/product-service';
import { resizeImage } from '../../../shared/utils/resize-image';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_ORIGINAL_BYTES = 10 * 1024 * 1024;
const MAX_FINAL_BYTES = 5 * 1024 * 1024;

@Component({
  selector: 'app-product-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './product-form.html',
})
export class ProductForm {
  private readonly fb = inject(FormBuilder);
  private readonly products = inject(ProductService);
  private readonly images = inject(ProductImageService);
  private readonly router = inject(Router);

  readonly id = input<string>();

  protected readonly categories = CATEGORIES;
  protected readonly isEdit = computed(() => this.id() !== undefined);

  protected readonly loadingProduct = signal(false);
  protected readonly saving = signal(false);
  protected readonly processingImage = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly imageError = signal<string | null>(null);
  protected readonly previewUrl = signal<string | null>(null);
  protected readonly currentImage = signal<string | null>(null);
  private readonly imageFile = signal<File | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.required, Validators.minLength(10)]],
    price: [0, [Validators.required, Validators.min(1)]],
    categorySlug: ['', [Validators.required]],
    material: [''],
    notes: [''],
    stock: [0, [Validators.required, Validators.min(0)]],
    visible: [true],
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.revokePreview());

    effect(() => {
      const id = this.id();
      if (id !== undefined) {
        untracked(() => void this.load(Number(id)));
      }
    });
  }

  protected hasError(field: string, error: string): boolean {
    const control = this.form.get(field);
    return !!control && control.touched && control.hasError(error);
  }

  protected async onFileSelected(event: Event): Promise<void> {
    const element = event.target as HTMLInputElement;
    const file = element.files?.[0];
    this.imageError.set(null);
    if (!file) {
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      this.rejectFile(element, 'Solo se permiten imágenes JPG, PNG o WebP.');
      return;
    }
    if (file.size > MAX_ORIGINAL_BYTES) {
      this.rejectFile(element, 'La imagen original no puede superar 10 MB.');
      return;
    }

    this.processingImage.set(true);
    try {
      const processed = await resizeImage(file);
      if (processed.size > MAX_FINAL_BYTES) {
        this.rejectFile(element, 'La imagen sigue siendo demasiado pesada. Prueba con otra.');
        return;
      }
      this.imageFile.set(processed);
      this.revokePreview();
      this.previewUrl.set(URL.createObjectURL(processed));
    } catch {
      this.rejectFile(element, 'No se pudo procesar la imagen.');
    } finally {
      this.processingImage.set(false);
    }
  }

  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const file = this.imageFile();
    if (!this.isEdit() && !file) {
      this.imageError.set('Selecciona una imagen para el producto.');
      return;
    }

    this.saving.set(true);
    this.errorMessage.set(null);

    let uploadedUrl: string | null = null;
    let saved = false;

    try {
      if (file) {
        uploadedUrl = await this.images.upload(file);
      }

      const image = uploadedUrl ?? this.currentImage();
      if (!image) {
        this.errorMessage.set('No se pudo determinar la imagen del producto.');
        return;
      }

      const value = this.form.getRawValue();
      const input: ProductInput = {
        name: value.name.trim(),
        description: value.description.trim(),
        price: Math.round(value.price),
        categorySlug: value.categorySlug,
        image,
        material: value.material.trim() || undefined,
        notes: value.notes.trim() || undefined,
        stock: Math.max(0, Math.round(value.stock)),
        visible: value.visible,
      };

      if (this.isEdit()) {
        await this.products.update(Number(this.id()), input);
      } else {
        await this.products.create(input);
      }
      saved = true;

      const previousImage = this.currentImage();
      if (this.isEdit() && uploadedUrl && previousImage) {
        await this.images.remove(previousImage);
      }

      await this.router.navigateByUrl('/admin');
    } catch (error) {
      if (uploadedUrl && !saved) {
        await this.images.remove(uploadedUrl);
      }
      this.errorMessage.set(this.describe(error));
    } finally {
      this.saving.set(false);
    }
  }

  private async load(id: number): Promise<void> {
    this.loadingProduct.set(true);
    const product = await firstValueFrom(this.products.getByIdAdmin(id));
    this.loadingProduct.set(false);

    if (!product) {
      this.errorMessage.set('Producto no encontrado.');
      return;
    }

    this.currentImage.set(product.image);
    this.form.patchValue({
      name: product.name,
      description: product.description,
      price: product.price,
      categorySlug: product.categorySlug,
      material: product.material ?? '',
      notes: product.notes ?? '',
      stock: product.stock,
      visible: product.visible,
    });
  }

  private rejectFile(element: HTMLInputElement, message: string): void {
    element.value = '';
    this.imageFile.set(null);
    this.imageError.set(message);
  }

  private revokePreview(): void {
    const url = this.previewUrl();
    if (url) {
      URL.revokeObjectURL(url);
      this.previewUrl.set(null);
    }
  }

  private describe(error: unknown): string {
    const code = (error as { code?: string } | null)?.code;
    if (code === '42501' || code === 'PGRST116') {
      return 'No tienes permiso para realizar esta acción.';
    }
    return 'No se pudo guardar el producto. Inténtalo de nuevo.';
  }
}
