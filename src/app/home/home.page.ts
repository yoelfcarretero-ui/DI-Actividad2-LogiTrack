import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonList,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cubeOutline, filterOutline, searchOutline } from 'ionicons/icons';

import { PackageCardComponent } from '../components/package-card/package-card.component';
import type { PriorityFilter, StatusChangeEvent } from '../models/package.model';
import { PackageService } from '../services/package.service';

/**
 * Página contenedora ("smart component"): orquesta el estado y delega la
 * presentación de cada paquete en <app-package-card>.
 */
@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonSearchbar,
    IonSelect,
    IonSelectOption,
    IonList,
    IonItem,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
    IonIcon,
    PackageCardComponent,
  ],
})
export class HomePage {
  private readonly packageService = inject(PackageService);

  readonly stats = this.packageService.stats;

  /** Estado de la UI (ViewModel). */
  readonly searchTerm = signal('');
  readonly priorityFilter = signal<PriorityFilter>('ALL');

  /** Lista visible = paquetes filtrados por prioridad y código de seguimiento. */
  readonly visiblePackages = computed(() => {
    const term = this.searchTerm().trim().toUpperCase();
    const priority = this.priorityFilter();
    return this.packageService
      .packages()
      .filter((p) => priority === 'ALL' || p.priority === priority)
      .filter((p) => term === '' || p.trackingCode.includes(term));
  });

  constructor() {
    addIcons({ cubeOutline, filterOutline, searchOutline });
  }

  onSearch(value: string | null | undefined): void {
    this.searchTerm.set(value ?? '');
  }

  onPriorityChange(value: PriorityFilter): void {
    this.priorityFilter.set(value);
  }

  onStatusChange(event: StatusChangeEvent, sliding?: IonItemSliding): void {
    this.packageService.updateStatus(event.id, event.newStatus);
    void sliding?.close();
  }
}
