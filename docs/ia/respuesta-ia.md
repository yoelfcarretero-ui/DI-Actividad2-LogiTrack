Aquí tienes una implementación con un `Subject` que recibe el texto de la barra, seguido de `debounceTime`, `distinctUntilChanged` y `switchMap`, y el resultado se muestra con `async`.

## Servicio: `package.service.ts`

```ts
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface WarehousePackage {
  id: string;
  trackingCode: string;      // p. ej. 'LTK-1234-ES'
  destinationHub: string;
  weightKg: number;
  priority: 'alta' | 'media' | 'baja';
  status: string;
  timestamp: Date;
}

@Injectable({ providedIn: 'root' })
export class PackageService {
  private readonly packages: WarehousePackage[] = [
    // ...tu array de paquetes
  ];

  getAll(): WarehousePackage[] {
    return this.packages;
  }

  // Devuelve un Observable para que switchMap pueda cancelar búsquedas anteriores.
  // Si más adelante consultas una API HTTP, basta con devolver ese Observable aquí.
  searchByTrackingCode(term: string): Observable<WarehousePackage[]> {
    const query = term.trim().toUpperCase();

    const result = query
      ? this.packages.filter(p => p.trackingCode.toUpperCase().includes(query))
      : this.packages;

    return of(result);
  }
}
```

## Componente: `home.page.ts`

```ts
import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { Subject } from 'rxjs';
import {
  debounceTime,
  distinctUntilChanged,
  map,
  startWith,
  switchMap,
} from 'rxjs/operators';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonSearchbar, IonList, IonItem, IonLabel, IonNote,
} from '@ionic/angular/standalone';
import { PackageService, WarehousePackage } from '../services/package.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  standalone: true,
  imports: [
    AsyncPipe,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonSearchbar, IonList, IonItem, IonLabel, IonNote,
  ],
})
export class HomePage {
  private readonly packageService = inject(PackageService);

  // Flujo de texto introducido en la barra de búsqueda
  private readonly searchTerms = new Subject<string>();

  readonly packages$ = this.searchTerms.pipe(
    map(term => term.trim()),
    debounceTime(300),                 // espera a que el usuario deje de escribir
    distinctUntilChanged(),            // ignora términos repetidos consecutivos
    switchMap(term =>                  // cancela la búsqueda anterior y lanza la nueva
      this.packageService.searchByTrackingCode(term)
    ),
    startWith(this.packageService.getAll()) // muestra todos los paquetes al inicio
  );

  onSearch(event: CustomEvent): void {
    this.searchTerms.next(event.detail.value ?? '');
  }
}
```

## Plantilla: `home.page.html`

```html
<ion-header>
  <ion-toolbar>
    <ion-title>Paquetes</ion-title>
  </ion-toolbar>
  <ion-toolbar>
    <ion-searchbar
      placeholder="Buscar por código (p. ej. LTK-1234-ES)"
      (ionInput)="onSearch($event)">
    </ion-searchbar>
  </ion-toolbar>
</ion-header>

<ion-content>
  <ion-list>
    @for (pkg of (packages$ | async) ?? []; track pkg.id) {
      <ion-item>
        <ion-label>
          <h2>{{ pkg.trackingCode }}</h2>
          <p>{{ pkg.destinationHub }} · {{ pkg.weightKg }} kg</p>
        </ion-label>
        <ion-note slot="end">{{ pkg.status }}</ion-note>
      </ion-item>
    } @empty {
      <ion-item>
        <ion-label>No se encontraron paquetes</ion-label>
      </ion-item>
    }
  </ion-list>
</ion-content>
```

## Notas

- **Por qué cada operador:** `debounceTime(300)` evita filtrar en cada pulsación, `distinctUntilChanged()` evita trabajo repetido si el texto no cambia de verdad, y `switchMap` cancela la búsqueda anterior si llega una nueva. Con un array local `of()` se completa de inmediato, pero con HTTP el `switchMap` evita que respuestas antiguas sobrescriban resultados nuevos.
- **Evento de la barra:** uso `(ionInput)` porque emite en cada tecla. Si prefieres esperar a que el usuario termine, cambia a `(ionChange)` y puedes quitar el `debounceTime`.
- **Tipos:** adapta `priority` y `status` a los valores reales de tu proyecto. Si `timestamp` es un string ISO, cambia el tipo.
- **Búsqueda:** `includes` busca en cualquier parte del código. Si quieres solo prefijos, usa `startsWith`.
- **Sin `async`:** si prefieres no usar el pipe, puedes suscribirte en `ngOnInit` con `takeUntilDestroyed()` de `@angular/core/rxjs-interop`, pero el `async` pipe ya gestiona la suscripción.