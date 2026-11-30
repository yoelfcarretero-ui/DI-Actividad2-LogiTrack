import type { PackagePriority, PackageStatus } from './package.model';

/** Metadatos de presentación (texto + color Ionic) desacoplados del modelo de dominio. */
export interface UiMeta {
  readonly label: string;
  readonly color: 'success' | 'danger' | 'warning' | 'primary' | 'medium' | 'tertiary';
}

export const STATUS_META: Readonly<Record<PackageStatus, UiMeta>> = {
  IN_TRANSIT: { label: 'En tránsito', color: 'warning' },
  INSPECTED: { label: 'Inspeccionado', color: 'success' },
  REJECTED: { label: 'Rechazado', color: 'danger' },
};

export const PRIORITY_META: Readonly<Record<PackagePriority, UiMeta>> = {
  CRITICAL: { label: 'Crítica', color: 'danger' },
  STANDARD: { label: 'Estándar', color: 'primary' },
  LOW: { label: 'Baja', color: 'medium' },
};
