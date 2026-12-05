import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { UserPageComponent } from '../../components/user-page-compnent/user-page-compnent';
import { PageTitleComponent } from '../../components/page-title-component/page-title-component';
import { UrlService } from '../../core/services/url/url-service';
import { AuthService } from '../../core/services/auth/auth-service';
import { UrlDtoRequest, UrlDtoResponse } from '../../core/models/url.model';

@Component({
  selector: 'app-url-form-component, app-url-form',
  standalone: true,
  imports: [CommonModule, FormsModule, UserPageComponent, PageTitleComponent],
  templateUrl: './url-form-component.html',
  styleUrl: './url-form-component.scss',
})
export class UrlFormComponent {
  externalUrl = '';
  customName = '';
  isLoading = false;
  errorMessage = '';
  createdUrl: UrlDtoResponse | null = null;
  copied = false;

  private authService = inject(AuthService, { optional: true });

  constructor(
    private urlService: UrlService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  get isAuthenticated(): boolean {
    return this.authService?.isAuthenticated() ?? false;
  }

  onSubmit(form: NgForm): void {
    this.errorMessage = '';
    this.copied = false;

    if (form.invalid || !this.externalUrl.trim()) {
      this.errorMessage = 'Por favor, informe uma URL externa válida.';
      this.cdr.detectChanges();
      return;
    }

    let formattedUrl = this.externalUrl.trim();
    if (!/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = `https://${formattedUrl}`;
    }

    const payload: UrlDtoRequest = {
      external_url: formattedUrl,
      name: this.customName.trim() ? this.customName.trim() : undefined,
    };

    this.isLoading = true;
    this.cdr.detectChanges();

    this.urlService
      .createUrl(payload)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        }),
      )
      .subscribe({
        next: (response) => {
          if (this.isAuthenticated) {
            this.router.navigate(['/links']);
            return;
          }

          this.createdUrl = response?.data ?? null;
          this.externalUrl = '';
          this.customName = '';
          form.resetForm?.();
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.errorMessage = this.extractErrorMessage(err);
          this.cdr.detectChanges();
        },
      });
  }

  copyShortUrl(): void {
    const shortUrl = this.createdUrl?.url;
    if (!shortUrl) {
      return;
    }

    if (navigator?.clipboard?.writeText) {
      navigator.clipboard
        .writeText(shortUrl)
        .then(() => this.markAsCopied())
        .catch(() => this.fallbackCopy(shortUrl));
    } else {
      this.fallbackCopy(shortUrl);
    }
  }

  createAnother(): void {
    this.createdUrl = null;
    this.copied = false;
    this.errorMessage = '';
    this.externalUrl = '';
    this.customName = '';
    this.cdr.detectChanges();
  }

  onCancel(): void {
    this.router.navigate(['/links']);
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }

  goToRegister(): void {
    this.router.navigate(['/register']);
  }

  private markAsCopied(): void {
    this.copied = true;
    this.cdr.detectChanges();
    setTimeout(() => {
      this.copied = false;
      this.cdr.detectChanges();
    }, 2000);
  }

  private fallbackCopy(text: string): void {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();

    try {
      const success = document.execCommand('copy');
      if (success) {
        this.markAsCopied();
      }
    } finally {
      document.body.removeChild(textarea);
    }
  }

  private extractErrorMessage(err: any): string {
    if (err?.name === 'TimeoutError' || err?.status === 504 || err?.status === 408) {
      return 'Tempo limite esgotado. O servidor demorou muito para responder. Tente novamente.';
    }

    if (err?.status === 0) {
      return 'Não foi possível conectar ao servidor. Verifique se o servidor está online ou sua conexão.';
    }

    if (err?.error?.message) {
      return err.error.message;
    }

    if (typeof err?.error === 'string' && err.error.trim()) {
      return err.error;
    }

    return 'Erro ao criar o link encurtado. Verifique os dados informados.';
  }
}
