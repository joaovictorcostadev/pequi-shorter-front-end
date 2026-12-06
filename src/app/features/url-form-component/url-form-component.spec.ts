import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { FormsModule, NgForm } from '@angular/forms';
import { UrlFormComponent } from './url-form-component';
import { UrlService } from '../../core/services/url/url-service';
import { AuthService } from '../../core/services/auth/auth-service';

describe('UrlFormComponent', () => {
  let component: UrlFormComponent;
  let fixture: ComponentFixture<UrlFormComponent>;
  let urlServiceMock: {
    createUrl: ReturnType<typeof vi.fn>;
  };
  let authServiceMock: {
    isAuthenticated: ReturnType<typeof vi.fn>;
  };
  let router: Router;

  beforeEach(async () => {
    urlServiceMock = {
      createUrl: vi.fn(),
    };
    authServiceMock = {
      isAuthenticated: vi.fn().mockReturnValue(true),
    };

    await TestBed.configureTestingModule({
      imports: [UrlFormComponent, FormsModule],
      providers: [
        { provide: UrlService, useValue: urlServiceMock },
        { provide: AuthService, useValue: authServiceMock },
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UrlFormComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not submit when externalUrl is empty', () => {
    const fakeForm = { invalid: true } as NgForm;
    component.onSubmit(fakeForm);

    expect(urlServiceMock.createUrl).not.toHaveBeenCalled();
    expect(component.errorMessage).toContain('URL externa válida');
  });

  it('should format URL with https://, call service and navigate to /links when authenticated', () => {
    authServiceMock.isAuthenticated.mockReturnValue(true);
    const navigateSpy = vi.spyOn(router, 'navigate');
    urlServiceMock.createUrl.mockReturnValue(
      of({
        code: 200,
        message: 'Url created!',
        data: {
          id: 1,
          name: 'minha-url',
          external_url: 'https://meusite.com',
          user_id: 1,
          url: 'http://localhost:8000/r/minha-url',
        },
      }),
    );

    component.externalUrl = 'meusite.com';
    component.customName = 'minha-url';

    const fakeForm = { invalid: false } as NgForm;
    component.onSubmit(fakeForm);

    expect(urlServiceMock.createUrl).toHaveBeenCalledWith({
      external_url: 'https://meusite.com',
      name: 'minha-url',
    });
    expect(component.isLoading).toBe(false);
    expect(navigateSpy).toHaveBeenCalledWith(['/links']);
  });

  it('should render public layout and display created short link without navigating when unauthenticated', () => {
    authServiceMock.isAuthenticated.mockReturnValue(false);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.page-public-shortener')).toBeTruthy();
    expect(compiled.querySelector('.public-header')).toBeNull();
    expect(compiled.querySelector('.logo-icon .fa-link')).toBeTruthy();
    expect(compiled.querySelector('app-user-page-component')).toBeNull();

    const navigateSpy = vi.spyOn(router, 'navigate');
    const createdData = {
      id: 10,
      name: 'publico1',
      external_url: 'https://meusite.com',
      user_id: null,
      url: 'http://localhost:8000/r/publico1',
    };

    urlServiceMock.createUrl.mockReturnValue(
      of({
        code: 200,
        message: 'Url created!',
        data: createdData,
      }),
    );

    component.externalUrl = 'meusite.com';
    const fakeForm = { invalid: false, resetForm: vi.fn() } as unknown as NgForm;
    component.onSubmit(fakeForm);

    expect(navigateSpy).not.toHaveBeenCalled();
    expect(component.createdUrl).toEqual(createdData);
    expect(compiled.querySelector('.result-card')).toBeTruthy();
    expect(compiled.querySelector('.result-short-url')?.textContent).toContain(
      'http://localhost:8000/r/publico1',
    );
  });

  it('should copy shortened URL and reset on createAnother in public mode', async () => {
    authServiceMock.isAuthenticated.mockReturnValue(false);
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextMock },
      configurable: true,
    });

    component.createdUrl = {
      id: 10,
      name: 'publico1',
      external_url: 'https://meusite.com',
      url: 'http://localhost:8000/r/publico1',
    };

    component.copyShortUrl();
    expect(writeTextMock).toHaveBeenCalledWith('http://localhost:8000/r/publico1');

    await Promise.resolve();
    expect(component.copied).toBe(true);

    component.createAnother();
    expect(component.createdUrl).toBeNull();
    expect(component.copied).toBe(false);
  });

  it('should show errorMessage when createUrl fails', () => {
    urlServiceMock.createUrl.mockReturnValue(
      throwError(() => ({
        error: { message: 'Url existed!' },
      })),
    );

    component.externalUrl = 'https://google.com';
    const fakeForm = { invalid: false } as NgForm;
    component.onSubmit(fakeForm);

    expect(component.isLoading).toBe(false);
    expect(component.errorMessage).toBe('Url existed!');
  });

  it('should navigate to /links on cancel', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');
    component.onCancel();
    expect(navigateSpy).toHaveBeenCalledWith(['/links']);
  });

  it('should navigate to /login and /register from public actions', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');
    component.goToLogin();
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);

    component.goToRegister();
    expect(navigateSpy).toHaveBeenCalledWith(['/register']);
  });
});
