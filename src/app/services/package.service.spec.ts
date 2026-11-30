import { TestBed } from '@angular/core/testing';

import { isValidTrackingCode } from '../models/package.model';

import { PackageService } from './package.service';

describe('PackageService', () => {
  let service: PackageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PackageService);
  });

  it('carga paquetes mock con códigos LTK-XXXX-ES válidos', () => {
    const list = service.packages();
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((p) => isValidTrackingCode(p.trackingCode))).toBe(true);
  });

  it('updateStatus crea un nuevo array (inmutable) y actualiza los contadores', () => {
    const before = service.packages();
    const target = before.find((p) => p.status === 'IN_TRANSIT');
    expect(target).toBeDefined();
    const inspectedBefore = service.stats().inspected;

    service.updateStatus(target!.id, 'INSPECTED');

    const after = service.packages();
    expect(after).not.toBe(before);
    expect(after.find((p) => p.id === target!.id)?.status).toBe('INSPECTED');
    expect(target!.status).toBe('IN_TRANSIT'); // el objeto original no se muta
    expect(service.stats().inspected).toBe(inspectedBefore + 1);
  });
});
