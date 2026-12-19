import { Injectable, computed, inject, signal } from '@angular/core';
import { AuthError, Session, User } from '@supabase/supabase-js';
import { SupabaseService } from './supabase-service';

export interface SignUpResult {
  error: string | null;
  needsConfirmation: boolean;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly supabase = inject(SupabaseService).client;

  private readonly _session = signal<Session | null>(null);
  private readonly _ready = signal(false);
  private readonly initialized: Promise<void>;

  readonly ready = this._ready.asReadonly();
  readonly user = computed<User | null>(() => this._session()?.user ?? null);
  readonly isLoggedIn = computed(() => this.user() !== null);
  readonly isAdmin = computed(() => this.user()?.app_metadata?.['role'] === 'admin');
  readonly recovering = signal(false);  

  constructor() {
    this.initialized = new Promise<void>((resolve) => {
      this.supabase.auth.onAuthStateChange((event, session) => {  
        if (event === 'PASSWORD_RECOVERY') {
          this.recovering.set(true);
        }   
        this._session.set(session);
        this._ready.set(true);
        resolve();
      });
    });
  }

  whenReady(): Promise<void> {
    return this.initialized;
  }

  async signUp(email: string, password: string): Promise<SignUpResult> {
    const { data, error } = await this.supabase.auth.signUp({ email, password,
  options: {
    emailRedirectTo: `${window.location.origin}/login`,
  }, });
    if (error) {
      return { error: this.translate(error), needsConfirmation: false };
    }
    return { error: null, needsConfirmation: data.session === null };
  }

  async signIn(email: string, password: string): Promise<string | null> {
    const { error } = await this.supabase.auth.signInWithPassword({ email, password });
    return error ? this.translate(error) : null;
  }
  async requestPasswordReset(email: string): Promise<void> {
  const { error } = await this.supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/nueva-contrasena`,
  });
  if (error) throw error;
}

async updatePassword(password: string): Promise<void> {
  const { error } = await this.supabase.auth.updateUser({ password });
  if (error) throw error;
  this.recovering.set(false);
}

  async signOut(): Promise<void> {
    await this.supabase.auth.signOut();
  }

  private translate(error: AuthError): string {
    switch (error.code) {
      case 'invalid_credentials':
        return 'Correo o contraseña incorrectos.';
      case 'email_not_confirmed':
        return 'Debes confirmar tu correo antes de entrar. Revisa tu bandeja de entrada.';
      case 'weak_password':
        return 'La contraseña es muy débil. Usa al menos 8 caracteres.';
      case 'user_already_exists':
        return 'Ese correo ya está registrado.';
      case 'over_email_send_rate_limit':
        return 'Se enviaron demasiados correos. Inténtalo de nuevo en un rato.';
      default:
        return 'Ocurrió un error. Inténtalo de nuevo.';
    }
  }
}