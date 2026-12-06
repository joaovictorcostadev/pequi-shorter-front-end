import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { finalize } from 'rxjs';
import { UserPageCompnent } from '../../components/user-page-compnent/user-page-compnent';
import { PageTitleComponent } from '../../components/page-title-component/page-title-component';
import { UrlService } from '../../core/services/url/url-service';

@Component({
  selector: 'app-home-component',
  standalone: true,
  imports: [UserPageCompnent, PageTitleComponent],
  templateUrl: './home-component.html',
  styleUrl: './home-component.scss',
})
export class HomeComponent implements OnInit {
  activeLinks = 0;
  totalClicks = 0;
  isLoading = false;
  errorMessage = '';

  constructor(
    private urlService: UrlService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.urlService
      .getUrlUserStats()
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        }),
      )
      .subscribe({
        next: (response) => {
          const stats = Array.isArray(response?.data) ? response.data : [];
          this.activeLinks = stats.length;
          this.totalClicks = stats.reduce(
            (sum, item) => sum + (Number(item?.access_total) || 0),
            0,
          );
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.errorMessage =
            err?.error?.message ||
            'Não foi possível carregar as estatísticas. Verifique sua conexão e tente novamente.';
          this.cdr.detectChanges();
        },
      });
  }

  formatNumber(value: number): string {
    return value.toLocaleString('pt-BR');
  }
}
