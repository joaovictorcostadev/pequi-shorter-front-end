import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { HomeComponent } from './home-component';
import { UrlService } from '../../core/services/url/url-service';
import { UrlUserStatsList } from '../../core/models/url.model';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let urlServiceMock: {
    getUrlUserStats: ReturnType<typeof vi.fn>;
  };

  const mockStatsResponse: UrlUserStatsList = {
    code: 200,
    message: 'Stats found!',
    data: [
      { url_id: 1, access_total: 1000 },
      { url_id: 2, access_total: 420 },
      { url_id: 3, access_total: 0 },
    ],
  };

  beforeEach(async () => {
    urlServiceMock = {
      getUrlUserStats: vi.fn().mockReturnValue(of(mockStatsResponse)),
    };

    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        { provide: UrlService, useValue: urlServiceMock },
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should load and display active links and total clicks on init', () => {
    fixture.detectChanges();

    expect(urlServiceMock.getUrlUserStats).toHaveBeenCalledTimes(1);
    expect(component.isLoading).toBe(false);
    expect(component.activeLinks).toBe(3);
    expect(component.totalClicks).toBe(1420);

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Links Ativos');
    expect(compiled.textContent).toContain('3');
    expect(compiled.textContent).toContain('Cliques Totais');
    expect(compiled.textContent).toContain('1.420');
    expect(compiled.textContent).not.toContain('Taxa de Conversão');
  });

  it('should handle empty stats list', () => {
    urlServiceMock.getUrlUserStats.mockReturnValue(
      of({ code: 200, message: 'Stats found!', data: [] }),
    );
    fixture.detectChanges();

    expect(component.activeLinks).toBe(0);
    expect(component.totalClicks).toBe(0);

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Links Ativos');
    expect(compiled.textContent).toContain('Cliques Totais');
  });

  it('should show error message when loading stats fails and allow retry', () => {
    urlServiceMock.getUrlUserStats.mockReturnValueOnce(
      throwError(() => ({ error: { message: 'Erro ao carregar estatísticas' } })),
    );
    fixture.detectChanges();

    expect(component.isLoading).toBe(false);
    expect(component.errorMessage).toBe('Erro ao carregar estatísticas');

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Erro ao carregar estatísticas');

    urlServiceMock.getUrlUserStats.mockReturnValueOnce(of(mockStatsResponse));
    const retryBtn = compiled.querySelector('button.btn-outline-danger') as HTMLButtonElement;
    retryBtn.click();
    fixture.detectChanges();

    expect(component.errorMessage).toBe('');
    expect(component.activeLinks).toBe(3);
    expect(component.totalClicks).toBe(1420);
  });
});
