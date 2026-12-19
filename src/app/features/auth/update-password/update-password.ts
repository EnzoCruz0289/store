import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../../core/services/auth-service';
import { passwordsMatch } from '../../../shared/validators/passwords-match';

@Component({
  selector: 'app-update-password',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './update-password.html',
})
export class UpdatePassword {
  protected readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);

  readonly form = this.fb.nonNullable.group(
    {
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: [passwordsMatch] },
  );

  readonly saving = signal(false);
  readonly done = signal(false);
  readonly error = signal('');

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.saving()) return;

    this.saving.set(true);
    this.error.set('');
    try {
      await this.auth.updatePassword(this.form.controls.password.value);
      this.done.set(true);
    } catch {
      this.error.set('No pudimos cambiar la contraseña. Pide un nuevo enlace e intenta de nuevo.');
    } finally {
      this.saving.set(false);
    }
  }
}