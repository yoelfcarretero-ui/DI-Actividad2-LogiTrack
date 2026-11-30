import { Injectable, computed, signal } from '@angular/core';

import type { PackageStatus, WarehousePackage } from '../models/package.model';

/**
 * Datos mock de la cinta transportadora.
 * `as const satisfies` garantiza en compilación que cada objeto cumple el modelo
 * y que el array semilla es inmutable.
 */
const INITIAL_PACKAGES = [
  {
    id: '3f6c1a2e-8b4d-4c7a-9e1f-2a5b6c7d8e01',
    trackingCode: 'LTK-1042-ES',
    destinationHub: 'Madrid · Coslada',
    weightKg: 12.4,
    priority: 'CRITICAL',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-30T07:42:00'),
  },
  {
    id: '7a9d2c4b-1e3f-4a6b-8c5d-9e0f1a2b3c02',
    trackingCode: 'LTK-2318-ES',
    destinationHub: 'Barcelona · Zona Franca',
    weightKg: 3.1,
    priority: 'STANDARD',
    status: 'INSPECTED',
    timestamp: new Date('2026-11-30T07:51:00'),
  },
  {
    id: 'b2e4f6a8-3c5d-4e7f-9a1b-2c3d4e5f6a03',
    trackingCode: 'LTK-0577-ES',
    destinationHub: 'Valencia · Puerto',
    weightKg: 27.9,
    priority: 'LOW',
    status: 'REJECTED',
    timestamp: new Date('2026-11-30T08:03:00'),
  },
  {
    id: 'c4d6e8f0-5a7b-4c9d-8e1f-3a4b5c6d7e04',
    trackingCode: 'LTK-3901-ES',
    destinationHub: 'Sevilla · Majarabique',
    weightKg: 8.0,
    priority: 'CRITICAL',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-30T08:10:00'),
  },
  {
    id: 'd6e8f0a2-7b9c-4d1e-8f2a-4b5c6d7e8f05',
    trackingCode: 'LTK-4456-ES',
    destinationHub: 'Bilbao · Arasur',
    weightKg: 1.6,
    priority: 'STANDARD',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-30T08:17:00'),
  },
  {
    id: 'e8f0a2b4-9c1d-4e3f-8a4b-5c6d7e8f9a06',
    trackingCode: 'LTK-5123-ES',
    destinationHub: 'Zaragoza · Plaza',
    weightKg: 45.2,
    priority: 'LOW',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-30T08:25:00'),
  },
  {
    id: 'f0a2b4c6-1d3e-4f5a-8b6c-6d7e8f9a0b07',
    trackingCode: 'LTK-6789-ES',
    destinationHub: 'Málaga · Guadalhorce',
    weightKg: 5.5,
    priority: 'CRITICAL',
    status: 'INSPECTED',
    timestamp: new Date('2026-11-30T08:31:00'),
  },
  {
    id: 'a1b3c5d7-2e4f-4a6b-8c7d-7e8f9a0b1c08',
    trackingCode: 'LTK-7350-ES',
    destinationHub: 'A Coruña · Arteixo',
    weightKg: 19.8,
    priority: 'STANDARD',
    status: 'REJECTED',
    timestamp: new Date('2026-11-30T08:40:00'),
  },
] as const satisfies readonly WarehousePackage[];

/**
 * Store reactivo de paquetes (capa "ViewModel/estado" del patrón MVVM).
 * - El estado vive en un `signal` privado: nadie fuera del servicio puede mutarlo.
 * - Se expone como `Signal` de solo lectura y se actualiza de forma inmutable.
 */
@Injectable({ providedIn: 'root' })
export class PackageService {
  private readonly _packages = signal<readonly WarehousePackage[]>(INITIAL_PACKAGES);

  /** Lista de paquetes de solo lectura para las vistas. */
  readonly packages = this._packages.asReadonly();

  /** Contadores derivados por estado (se recalculan solo cuando cambia la lista). */
  readonly stats = computed(() => {
    const list = this._packages();
    return {
      total: list.length,
      inTransit: list.filter((p) => p.status === 'IN_TRANSIT').length,
      inspected: list.filter((p) => p.status === 'INSPECTED').length,
      rejected: list.filter((p) => p.status === 'REJECTED').length,
    };
  });

  /** Cambia el estado de un paquete creando un nuevo array (actualización inmutable). */
  updateStatus(id: string, newStatus: PackageStatus): void {
    this._packages.update((list) =>
      list.map((pkg) => (pkg.id === id ? { ...pkg, status: newStatus, timestamp: new Date() } : pkg)),
    );
  }
}
