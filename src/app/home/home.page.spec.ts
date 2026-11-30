import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideIonicAngular } from '@ionic/angular';

import { HomePage } from './home.page';

describe('HomePage', () => {
  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;

  beforeEach(async () => {
    TestBed.configureTestingModule({ imports: [HomePage], providers: [provideIonicAngular()] });
    fixture = TestBed.createComponent(HomePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('filtra por prioridad al cambiar el signal enlazado con [(ngModel)]', () => {
    component.priorityFilter.set('CRITICAL');
    expect(component.visiblePackages().every((p) => p.priority === 'CRITICAL')).toBe(true);
    expect(component.visiblePackages().length).toBeGreaterThan(0);
  });
});
