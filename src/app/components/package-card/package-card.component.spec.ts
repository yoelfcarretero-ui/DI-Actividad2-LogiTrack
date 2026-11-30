import { TestBed } from '@angular/core/testing';
import { provideIonicAngular } from '@ionic/angular';

import type { StatusChangeEvent, WarehousePackage } from '../../models/package.model';

import { PackageCardComponent } from './package-card.component';

const PKG: WarehousePackage = {
  id: 'test-id',
  trackingCode: 'LTK-0001-ES',
  destinationHub: 'Madrid',
  weightKg: 2,
  priority: 'CRITICAL',
  status: 'IN_TRANSIT',
  timestamp: new Date('2026-11-30T08:00:00'),
};

describe('PackageCardComponent', () => {
  function setup(pkg: WarehousePackage = PKG) {
    TestBed.configureTestingModule({ imports: [PackageCardComponent], providers: [provideIonicAngular()] });
    const fixture = TestBed.createComponent(PackageCardComponent);
    fixture.componentRef.setInput('pkg', pkg);
    fixture.detectChanges();
    return fixture;
  }

  it('emite statusChange con el id y el nuevo estado', () => {
    const fixture = setup();
    const emitted: StatusChangeEvent[] = [];
    fixture.componentInstance.statusChange.subscribe((e) => emitted.push(e));

    fixture.componentInstance.markAs('REJECTED');

    expect(emitted).toEqual([{ id: 'test-id', newStatus: 'REJECTED' }]);
  });

  it('no emite si el paquete ya tiene ese estado', () => {
    const fixture = setup({ ...PKG, status: 'INSPECTED' });
    const emitted: StatusChangeEvent[] = [];
    fixture.componentInstance.statusChange.subscribe((e) => emitted.push(e));

    fixture.componentInstance.markAs('INSPECTED');

    expect(emitted).toEqual([]);
  });

  it('los botones solo-icono tienen nombre accesible (WCAG 4.1.2)', () => {
    const fixture = setup();
    const labels = Array.from(fixture.nativeElement.querySelectorAll('ion-button') as NodeListOf<HTMLElement>).map(
      (b) => b.getAttribute('aria-label'),
    );
    expect(labels).toEqual(['Marcar LTK-0001-ES como inspeccionado', 'Marcar LTK-0001-ES como rechazado']);
  });
});
