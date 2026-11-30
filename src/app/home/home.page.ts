import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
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
import { debounceTime, distinctUntilChanged, map } from 'rxjs';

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

  /**
   * Tarea 5 — término de búsqueda "amortiguado".
   * RxJS solo se usa donde aporta (tiempo): debounce + normalización + distinct.
   * toSignal() se suscribe en el contexto de inyección y se desuscribe solo al
   * destruirse el componente (DestroyRef) → sin fugas de memoria y sin subscribe() manual.
   */
  readonly debouncedTerm = toSignal(
    toObservable(this.searchTerm).pipe(
      debounceTime(250),
      map((term) => term.trim().toUpperCase()),
      distinctUntilChanged(),
    ),
    { initialValue: '' },
  );

  /**
   * Lista visible = estado global ∩ prioridad ∩ búsqueda.
   * Al ser computed() se recalcula también cuando cambia el estado de un paquete
   * (Tarea 3), algo que la versión RxJS de la IA no hacía.
   */
  readonly visiblePackages = computed(() => {
    const term = this.debouncedTerm();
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
