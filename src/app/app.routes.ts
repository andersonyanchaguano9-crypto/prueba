import { Routes } from '@angular/router';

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
  {
    path: 'folder/:id',
    loadComponent: () =>
      import('./folder/folder.page').then((m) => m.FolderPage),
  },
];
