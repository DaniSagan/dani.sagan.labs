import { Component } from '@angular/core';
import { clearNearbyLocation } from '../tools/nearby-services/nearby-location-cookie';

@Component({
  selector: 'app-privacy',
  standalone: true,
  templateUrl: './privacy.component.html',
  styleUrls: ['./privacy.component.css'],
})
export class PrivacyComponent {
  storageMessage = '';
  cadStorageMessage = '';

  clearCadData(): void {
    if (!window.confirm('¿Borrar todos los proyectos de interiores y la biblioteca de muebles de este navegador? Descarga JSON antes si quieres conservarlos. Cierra otras pestañas del editor.')) return;
    this.cadStorageMessage = 'Borrando planos y muebles…';
    try {
      const request = indexedDB.deleteDatabase('dsl-interior-cad');
      request.onsuccess = () => this.cadStorageMessage = 'Se han borrado los proyectos de interiores y la biblioteca de muebles.';
      request.onerror = () => this.cadStorageMessage = 'No se han podido borrar los planos. Usa la configuración de almacenamiento del navegador.';
      request.onblocked = () => this.cadStorageMessage = 'Cierra las pestañas del editor de interiores para completar el borrado.';
    } catch {
      this.cadStorageMessage = 'No se ha podido acceder al almacenamiento de planos.';
    }
  }

  clearSavedData(): void {
    this.storageMessage = '';
    if (
      !window.confirm(
        '¿Borrar las partidas de Sudoku, los sistemas de Gravedad, los borradores de viajes, las fórmulas LaTeX y el último punto de búsqueda de Servicios cerca de ti guardados en este navegador? Esta acción no se puede deshacer. Los archivos descargados se conservarán.',
      )
    )
      return;

    try {
      for (const key of [
        'sudoku',
        'gravity-system-v1',
        'travel_planner_draft',
      ]) {
        localStorage.removeItem(key);
      }
      clearNearbyLocation(document);
      // Remove legacy drafts for the root, deployment base and tool paths.
      const basePath = new URL(document.baseURI).pathname.replace(/\/$/, '');
      const paths = new Set([
        '/',
        basePath || '/',
        `${basePath}/`,
        `${basePath}/tools`,
        `${basePath}/tools/`,
        `${basePath}/tools/travel-planner`,
      ]);
      for (const path of paths) {
        document.cookie = `travel_planner_draft=; Max-Age=0; Path=${path}; SameSite=Lax; Secure`;
        for (const cookie of document.cookie.split(';')) {
          const name = cookie.trim().split('=')[0];
          if (name.startsWith('dsl_formula_v1_')) document.cookie = `${name}=; Max-Age=0; Path=${path}; SameSite=Strict`;
        }
      }
      if (
        document.cookie
          .split(';')
          .some((cookie) => cookie.trim().startsWith('travel_planner_draft=') || cookie.trim().startsWith('dsl_formula_v1_'))
      ) {
        throw new Error('Legacy draft could not be removed');
      }
      this.storageMessage =
        'Se han borrado las partidas, sistemas, borradores, fórmulas y el último punto de búsqueda de este navegador. Si tienes una herramienta abierta en otra pestaña, ciérrala o recárgala para evitar que vuelva a guardar sus datos.';
    } catch {
      this.storageMessage =
        'No se han podido borrar todos los datos. Puedes eliminarlos desde la configuración de almacenamiento de tu navegador. Si tienes otra pestaña de esta web abierta, ciérrala o recárgala.';
    }
  }
}
