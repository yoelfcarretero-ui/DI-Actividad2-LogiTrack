/**
 * Modelo de dominio de LogiTrack Express.
 * Capa "Model" del patrón MVVM: solo tipos y reglas puras, sin dependencias de Angular.
 */

export type PackagePriority = 'CRITICAL' | 'STANDARD' | 'LOW';

export type PackageStatus = 'IN_TRANSIT' | 'INSPECTED' | 'REJECTED';

export interface WarehousePackage {
  /** Identificador único (UUID v4). */
  readonly id: string;
  /** Código de seguimiento con formato LTK-XXXX-ES. */
  readonly trackingCode: string;
  readonly destinationHub: string;
  readonly weightKg: number;
  readonly priority: PackagePriority;
  readonly status: PackageStatus;
  readonly timestamp: Date;
}

/** Payload que emite el componente hijo al padre cuando el operario cambia el estado. */
export interface StatusChangeEvent {
  readonly id: string;
  readonly newStatus: PackageStatus;
}

/** Filtro de prioridad de la toolbar: una prioridad concreta o todas. */
export type PriorityFilter = PackagePriority | 'ALL';

/** Formato oficial del código de seguimiento: LTK-XXXX-ES (4 dígitos). */
export const TRACKING_CODE_PATTERN = /^LTK-\d{4}-ES$/;

export function isValidTrackingCode(code: string): boolean {
  return TRACKING_CODE_PATTERN.test(code);
}
