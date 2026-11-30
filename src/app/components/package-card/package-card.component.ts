import { ChangeDetectionStrategy, Component, EventEmitter, Output, computed, input } from '@angular/core';
import { IonButton, IonIcon, IonLabel } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkmarkCircleOutline, closeCircleOutline } from 'ionicons/icons';

import { PRIORITY_META, STATUS_DOT_COLOR, STATUS_META } from '../../models/package-ui';
import type { PackageStatus, StatusChangeEvent, WarehousePackage } from '../../models/package.model';

/**
 * Componente de presentación ("dumb component") reutilizable.
 * - No inyecta PackageService: recibe datos por input() y comunica intenciones por @Output().
 * - OnPush + Signals: solo se re-renderiza cuando cambia la referencia del paquete.
 */
@Component({
  selector: 'app-package-card',
  templateUrl: './package-card.component.html',
  styleUrls: ['./package-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonLabel, IonButton, IonIcon],
})
export class PackageCardComponent {
  /** Paquete a representar (input Signal obligatorio y tipado). */
  readonly pkg = input.required<WarehousePackage>();

  /** Notifica al contenedor el nuevo estado elegido por el operario. */
  @Output() readonly statusChange = new EventEmitter<StatusChangeEvent>();

  readonly status = computed(() => STATUS_META[this.pkg().status]);
  readonly priority = computed(() => PRIORITY_META[this.pkg().priority]);
  readonly isInspected = computed(() => this.pkg().status === 'INSPECTED');
  readonly isRejected = computed(() => this.pkg().status === 'REJECTED');
  /** Color del indicador de estado, enlazado con [style.background-color]. */
  readonly statusColor = computed(() => STATUS_DOT_COLOR[this.pkg().status]);

  constructor() {
    addIcons({ checkmarkCircleOutline, closeCircleOutline });
  }

  markAs(newStatus: PackageStatus): void {
    if (this.pkg().status === newStatus) {
      return; // evita emisiones redundantes
    }
    this.statusChange.emit({ id: this.pkg().id, newStatus });
  }
}
