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

/** Color del punto de estado (siempre acompañado de texto, WCAG 1.4.1). */
export const STATUS_DOT_COLOR: Readonly<Record<PackageStatus, string>> = {
  IN_TRANSIT: '#d97706',
  INSPECTED: '#15803d',
  REJECTED: '#b91c1c',
};
