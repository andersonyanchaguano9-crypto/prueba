# Documentación del Proyecto - App Usuarios

---

## Portada

**Nombre del Estudiante:** [Tu Nombre Completo]

**Nombre de la Asignatura:** [Nombre de la Asignatura]

**Fecha de Entrega:** 27 de Noviembre de 2025

**Título del Proyecto:** Aplicación de Gestión de Usuarios con Ionic y Angular

---

## 1. Estructura del Proyecto

### 1.1 Componentes y Páginas

El proyecto está estructurado con componentes standalone de Angular, siguiendo las mejores prácticas modernas:

#### **Página: Usuarios** (`src/app/usuarios/`)
- **Archivo TypeScript:** `usuarios.page.ts`
- **Archivo HTML:** `usuarios.page.html`
- **Archivo SCSS:** `usuarios.page.scss`
- **Archivo Spec:** `usuarios.page.spec.ts`

**Descripción:** Página principal que muestra el listado de todos los usuarios obtenidos de la API. Incluye estados de carga y manejo de errores.

#### **Página: Usuario-Detalle** (`src/app/usuario-detalle/`)
- **Archivo TypeScript:** `usuario-detalle.page.ts`
- **Archivo HTML:** `usuario-detalle.page.html`
- **Archivo SCSS:** `usuario-detalle.page.scss`
- **Archivo Spec:** `usuario-detalle.page.spec.ts`

**Descripción:** Página de detalle que muestra información completa de un usuario seleccionado. Incluye navegación de regreso.

### 1.2 Servicios

#### **Servicio: UsuariosService** (`src/app/services/usuarios.service.ts`)

**Responsabilidades:**
- Realizar peticiones HTTP GET a la API de JSONPlaceholder
- Manejar errores de conexión y respuesta
- Proporcionar tipado fuerte con interfaces TypeScript
- Retornar observables para manejo reactivo de datos

**Interface Usuario:**
```typescript
export interface Usuario {
  id: number;
  name: string;
  username: string;
  email: string;
  address: {
    street: string;
    suite: string;
    city: string;
    zipcode: string;
    geo: { lat: string; lng: string; };
  };
  phone: string;
  website: string;
  company: {
    name: string;
    catchPhrase: string;
    bs: string;
  };
}
```

### 1.3 Rutas

**Archivo de Rutas:** `src/app/app.routes.ts`

```typescript
export const routes: Routes = [
  {
    path: '',
    redirectTo: 'usuarios',
    pathMatch: 'full',
  },
  {
    path: 'usuarios',
    loadComponent: () =>
      import('./usuarios/usuarios.page').then((m) => m.UsuariosPage),
  },
  {
    path: 'usuario-detalle',
    loadComponent: () =>
      import('./usuario-detalle/usuario-detalle.page').then((m) => m.UsuarioDetallePage),
  },
];
```

**Descripción de Rutas:**
- **Ruta raíz (`''`):** Redirige automáticamente a `/usuarios`
- **Ruta `/usuarios`:** Carga la página de listado de usuarios con lazy loading
- **Ruta `/usuario-detalle`:** Carga la página de detalle con lazy loading

---

## 2. Explicación Técnica

### 2.1 Proceso de Consumo de la API

#### **Configuración del HttpClient**

En `src/main.ts` se configura el proveedor de HttpClient:

```typescript
import { provideHttpClient } from '@angular/common/http';

bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(),
    // ... otros providers
  ],
});
```

#### **Implementación del Servicio**

El servicio `UsuariosService` utiliza el patrón de inyección de dependencias:

```typescript
@Injectable({
  providedIn: 'root'
})
export class UsuariosService {
  private apiUrl = 'https://jsonplaceholder.typicode.com/users';

  constructor(private http: HttpClient) {}

  getUsuarios(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.apiUrl).pipe(
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'Ha ocurrido un error desconocido';
    
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      errorMessage = `Error del servidor: ${error.status}\nMensaje: ${error.message}`;
    }
    
    return throwError(() => new Error(errorMessage));
  }
}
```

**Características:**
- Uso de `Observable` para programación reactiva
- Operador `catchError` de RxJS para manejo de errores
- Tipado genérico `<Usuario[]>` para type safety
- Manejo diferenciado de errores del cliente vs servidor

### 2.2 Método de Navegación Utilizado

Se utilizó **NavigationExtras con state** para pasar datos entre páginas.

#### **Navegación desde Usuarios Page:**

```typescript
verDetalle(usuario: Usuario) {
  this.router.navigate(['/usuario-detalle'], {
    state: { usuario }
  });
}
```

**Ventajas de este método:**
- Los datos no son visibles en la URL
- No hay límite de tamaño de datos
- Mantiene la privacidad de la información
- Más limpio que queryParams para objetos complejos

#### **Recepción en Usuario-Detalle Page:**

```typescript
constructor(private router: Router) {
  const navigation = this.router.getCurrentNavigation();
  if (navigation?.extras.state) {
    this.usuario = navigation.extras.state['usuario'];
  }
}

ngOnInit() {
  if (!this.usuario) {
    this.router.navigate(['/usuarios']);
  }
}
```

**Características:**
- Validación de existencia de datos
- Redirección automática si no hay datos
- Uso de optional chaining (`?.`) para seguridad

### 2.3 Lógica de Carga y Manejo de Errores

#### **Estado de Carga**

```typescript
export class UsuariosPage implements OnInit {
  usuarios: Usuario[] = [];
  loading = false;
  errorMessage = '';

  cargarUsuarios() {
    this.loading = true;
    this.errorMessage = '';

    this.usuariosService.getUsuarios().subscribe({
      next: (data) => {
        this.usuarios = data;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = error.message;
        this.loading = false;
      }
    });
  }
}
```

**Flujo de Estados:**
1. **Inicial:** `loading = false`, sin datos
2. **Cargando:** `loading = true`, muestra spinner
3. **Éxito:** `loading = false`, muestra lista de usuarios
4. **Error:** `loading = false`, muestra mensaje de error

#### **Visualización en HTML**

```html
<div *ngIf="loading" class="loading-container">
  <ion-spinner name="crescent"></ion-spinner>
  <p>Cargando usuarios...</p>
</div>

<div *ngIf="errorMessage" class="error-container">
  <p>{{ errorMessage }}</p>
</div>

<ion-list *ngIf="!loading && !errorMessage">
  <!-- Lista de usuarios -->
</ion-list>
```

---

## 3. Fragmentos de Código Relevantes

### 3.1 Servicio de Consumo Completo

```typescript
import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface Usuario {
  id: number;
  name: string;
  username: string;
  email: string;
  address: {
    street: string;
    suite: string;
    city: string;
    zipcode: string;
    geo: {
      lat: string;
      lng: string;
    };
  };
  phone: string;
  website: string;
  company: {
    name: string;
    catchPhrase: string;
    bs: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class UsuariosService {
  private apiUrl = 'https://jsonplaceholder.typicode.com/users';

  constructor(private http: HttpClient) {}

  getUsuarios(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.apiUrl).pipe(
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'Ha ocurrido un error desconocido';
    
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      errorMessage = `Error del servidor: ${error.status}\nMensaje: ${error.message}`;
    }
    
    return throwError(() => new Error(errorMessage));
  }
}
```

### 3.2 Página Usuarios - TypeScript

```typescript
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonSpinner,
  IonNote
} from '@ionic/angular/standalone';
import { UsuariosService, Usuario } from '../services/usuarios.service';

@Component({
  selector: 'app-usuarios',
  templateUrl: './usuarios.page.html',
  styleUrls: ['./usuarios.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonSpinner,
    IonNote
  ]
})
export class UsuariosPage implements OnInit {
  usuarios: Usuario[] = [];
  loading = false;
  errorMessage = '';

  constructor(
    private usuariosService: UsuariosService,
    private router: Router
  ) {}

  ngOnInit() {
    this.cargarUsuarios();
  }

  cargarUsuarios() {
    this.loading = true;
    this.errorMessage = '';

    this.usuariosService.getUsuarios().subscribe({
      next: (data) => {
        this.usuarios = data;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = error.message;
        this.loading = false;
      }
    });
  }

  verDetalle(usuario: Usuario) {
    this.router.navigate(['/usuario-detalle'], {
      state: { usuario }
    });
  }
}
```

### 3.3 Página Usuarios - HTML

```html
<ion-header [translucent]="true">
  <ion-toolbar>
    <ion-title>Usuarios</ion-title>
  </ion-toolbar>
</ion-header>

<ion-content [fullscreen]="true">
  <ion-header collapse="condense">
    <ion-toolbar>
      <ion-title size="large">Usuarios</ion-title>
    </ion-toolbar>
  </ion-header>

  <div *ngIf="loading" class="loading-container">
    <ion-spinner name="crescent"></ion-spinner>
    <p>Cargando usuarios...</p>
  </div>

  <div *ngIf="errorMessage" class="error-container">
    <p>{{ errorMessage }}</p>
  </div>

  <ion-list *ngIf="!loading && !errorMessage">
    <ion-item *ngFor="let usuario of usuarios" button (click)="verDetalle(usuario)">
      <ion-label>
        <h2>{{ usuario.name }}</h2>
        <p>{{ usuario.email }}</p>
        <ion-note>{{ usuario.address.city }} - {{ usuario.company.name }}</ion-note>
      </ion-label>
    </ion-item>
  </ion-list>
</ion-content>
```

### 3.4 Página Usuario-Detalle - TypeScript

```typescript
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonBackButton,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonItem,
  IonLabel,
  IonIcon
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  mailOutline, 
  callOutline, 
  globeOutline, 
  businessOutline, 
  locationOutline 
} from 'ionicons/icons';
import { Usuario } from '../services/usuarios.service';

@Component({
  selector: 'app-usuario-detalle',
  templateUrl: './usuario-detalle.page.html',
  styleUrls: ['./usuario-detalle.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonBackButton,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonItem,
    IonLabel,
    IonIcon
  ]
})
export class UsuarioDetallePage implements OnInit {
  usuario: Usuario | null = null;

  constructor(private router: Router) {
    addIcons({ 
      mailOutline, 
      callOutline, 
      globeOutline, 
      businessOutline, 
      locationOutline 
    });
    
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state) {
      this.usuario = navigation.extras.state['usuario'];
    }
  }

  ngOnInit() {
    if (!this.usuario) {
      this.router.navigate(['/usuarios']);
    }
  }
}
```

### 3.5 Página Usuario-Detalle - HTML

```html
<ion-header [translucent]="true">
  <ion-toolbar>
    <ion-buttons slot="start">
      <ion-back-button defaultHref="/usuarios"></ion-back-button>
    </ion-buttons>
    <ion-title>Detalle del Usuario</ion-title>
  </ion-toolbar>
</ion-header>

<ion-content [fullscreen]="true">
  <ion-card *ngIf="usuario">
    <ion-card-header>
      <ion-card-title>{{ usuario.name }}</ion-card-title>
    </ion-card-header>

    <ion-card-content>
      <ion-item lines="none">
        <ion-icon name="mail-outline" slot="start"></ion-icon>
        <ion-label>
          <h3>Email</h3>
          <p>{{ usuario.email }}</p>
        </ion-label>
      </ion-item>

      <ion-item lines="none">
        <ion-icon name="call-outline" slot="start"></ion-icon>
        <ion-label>
          <h3>Teléfono</h3>
          <p>{{ usuario.phone }}</p>
        </ion-label>
      </ion-item>

      <ion-item lines="none">
        <ion-icon name="globe-outline" slot="start"></ion-icon>
        <ion-label>
          <h3>Sitio Web</h3>
          <p>{{ usuario.website }}</p>
        </ion-label>
      </ion-item>

      <ion-item lines="none">
        <ion-icon name="location-outline" slot="start"></ion-icon>
        <ion-label>
          <h3>Dirección</h3>
          <p>{{ usuario.address.street }}, {{ usuario.address.suite }}</p>
          <p>{{ usuario.address.city }}, {{ usuario.address.zipcode }}</p>
        </ion-label>
      </ion-item>

      <ion-item lines="none">
        <ion-icon name="business-outline" slot="start"></ion-icon>
        <ion-label>
          <h3>Compañía</h3>
          <p><strong>{{ usuario.company.name }}</strong></p>
          <p>{{ usuario.company.catchPhrase }}</p>
        </ion-label>
      </ion-item>
    </ion-card-content>
  </ion-card>
</ion-content>
```

---

## 4. Evidencias

### 4.1 Instrucciones para Capturas de Pantalla

Para ejecutar la aplicación y obtener las capturas:

```bash
ionic serve
```

La aplicación se abrirá en `http://localhost:8100`

**Capturas requeridas:**

1. **Listado de Usuarios:**
   - Captura de la página principal mostrando la lista completa de usuarios
   - Debe mostrar: nombre, email, ciudad y compañía de cada usuario

2. **Estado de Carga:**
   - Captura del spinner mientras se cargan los datos
   - Usar DevTools para simular conexión lenta (Network throttling)

3. **Detalle de Usuario:**
   - Captura de la página de detalle con toda la información
   - Debe mostrar: email, teléfono, sitio web, dirección completa y compañía

4. **Estado de Error:**
   - Captura del mensaje de error
   - Simular desconectando la red o modificando temporalmente la URL de la API

5. **Navegación:**
   - Captura mostrando el botón de regreso en la página de detalle

### 4.2 Ubicación para Insertar Capturas

```
[INSERTAR CAPTURA: Listado de Usuarios]

[INSERTAR CAPTURA: Estado de Carga]

[INSERTAR CAPTURA: Detalle de Usuario]

[INSERTAR CAPTURA: Estado de Error]

[INSERTAR CAPTURA: Navegación con Botón de Regreso]
```

---

## 5. Reflexión Final

### 5.1 Aprendizajes Durante el Desarrollo

Durante el desarrollo de este proyecto se adquirieron los siguientes conocimientos:

1. **Consumo de APIs REST:**
   - Implementación de servicios HTTP en Angular
   - Manejo de observables y programación reactiva con RxJS
   - Gestión de errores en peticiones HTTP

2. **Navegación en Ionic/Angular:**
   - Uso de NavigationExtras con state para pasar datos complejos
   - Configuración de rutas con lazy loading
   - Implementación de navegación programática

3. **Componentes Standalone:**
   - Migración al nuevo modelo de componentes standalone de Angular
   - Importación selectiva de módulos de Ionic
   - Mejora en la modularidad y tree-shaking

4. **Gestión de Estados:**
   - Implementación de estados de carga (loading)
   - Manejo de estados de error con mensajes descriptivos
   - Mejora de la experiencia de usuario con feedback visual

5. **Buenas Prácticas:**
   - Tipado fuerte con TypeScript e interfaces
   - Separación de responsabilidades (servicios vs componentes)
   - Código limpio y mantenible

### 5.2 Posibles Mejoras y Ampliaciones Futuras

1. **Funcionalidades Adicionales:**
   - Implementar búsqueda y filtrado de usuarios
   - Agregar paginación para grandes volúmenes de datos
   - Incluir funcionalidad de favoritos con almacenamiento local
   - Implementar pull-to-refresh para actualizar la lista

2. **Optimizaciones:**
   - Implementar caché de datos para reducir peticiones
   - Agregar skeleton screens en lugar de spinners
   - Implementar virtual scrolling para mejor rendimiento
   - Optimizar imágenes y recursos

3. **Experiencia de Usuario:**
   - Agregar animaciones de transición entre páginas
   - Implementar modo oscuro/claro
   - Mejorar la accesibilidad (ARIA labels, navegación por teclado)
   - Agregar internacionalización (i18n)

4. **Funcionalidades Avanzadas:**
   - Integrar con otras APIs (posts, albums del usuario)
   - Implementar autenticación y autorización
   - Agregar capacidad de editar información de usuarios
   - Implementar sincronización offline con Capacitor

5. **Testing:**
   - Implementar pruebas unitarias completas
   - Agregar pruebas de integración
   - Implementar pruebas end-to-end con Cypress o Playwright

6. **Despliegue:**
   - Configurar CI/CD para despliegue automático
   - Compilar como aplicación nativa con Capacitor
   - Publicar en App Store y Google Play

---

## 6. Conclusiones

Este proyecto ha permitido desarrollar una aplicación funcional y completa utilizando las tecnologías modernas de Ionic y Angular. Se han implementado todas las funcionalidades requeridas:

✅ Consumo de API REST con manejo de errores
✅ Listado de usuarios con información relevante
✅ Navegación a página de detalle con datos completos
✅ Estados de carga y error implementados
✅ Arquitectura limpia y escalable
✅ Código bien estructurado y documentado

La aplicación es completamente funcional y puede ser ejecutada con `ionic serve`, cumpliendo con todos los requerimientos técnicos establecidos.

---

## Anexos

### Comandos Útiles

```bash
# Instalar dependencias
npm install

# Ejecutar en desarrollo
ionic serve

# Compilar para producción
ionic build --prod

# Ejecutar tests
npm test

# Generar nueva página
ionic generate page nombre-pagina

# Generar nuevo servicio
ionic generate service nombre-servicio
```

### Tecnologías Utilizadas

- **Ionic Framework:** v8.0.0
- **Angular:** v20.0.0
- **TypeScript:** v5.9.0
- **RxJS:** v7.8.0
- **Capacitor:** v7.4.4

### Referencias

- [Documentación Oficial de Ionic](https://ionicframework.com/docs)
- [Documentación Oficial de Angular](https://angular.dev)
- [JSONPlaceholder API](https://jsonplaceholder.typicode.com)
- [RxJS Documentation](https://rxjs.dev)

---

**Fin del Documento**
