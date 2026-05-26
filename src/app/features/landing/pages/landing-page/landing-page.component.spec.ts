import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { LandingPageComponent } from './landing-page.component';

describe('LandingPageComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LandingPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should render the loyalty landing page headline', async () => {
    const fixture = TestBed.createComponent(LandingPageComponent);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain(
      'Reward loyal customers without paper cards.',
    );
  });

  it('should render account action links', async () => {
    const fixture = TestBed.createComponent(LandingPageComponent);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const links = Array.from(compiled.querySelectorAll<HTMLAnchorElement>('.auth-actions a')).map(
      (link) => link.textContent?.trim(),
    );

    expect(links).toEqual(['Sign in', 'Sign up']);
  });
});
