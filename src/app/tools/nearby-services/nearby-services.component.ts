import { CommonModule, DOCUMENT } from '@angular/common';
import { AfterViewInit, Component, ElementRef, HostListener, Injector, OnDestroy, ViewChild, afterNextRender, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import * as L from 'leaflet';
import { readNearbyLocation, saveNearbyLocation } from './nearby-location-cookie';
import {
  CATEGORY_GROUPS, MAX_LATITUDE, MAX_RADIUS, MIN_RADIUS, NearbyQuery, Place, Point,
  ServiceCategory, fetchPlaces, placeDetails, postpassQuery, validPoint,
} from './nearby-model';

const INITIAL_POINT: Point = { lat: 40.416775, lon: -3.70379 };
const DISTANCE_FORMAT = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2 });
const PAGE_SIZE = 15;

function normalizeName(name: string): string {
  return name.toLocaleLowerCase('es').normalize('NFD').replace(/\p{M}/gu, '');
}

@Component({
  selector: 'app-nearby-services',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './nearby-services.component.html',
  styleUrls: ['./nearby-services.component.css', './nearby-results.css'],
})
export class NearbyServicesComponent implements AfterViewInit, OnDestroy {
  @ViewChild('workspaceRoot') private workspaceRoot!: ElementRef<HTMLDivElement>;
  @ViewChild('fullscreenButton') private fullscreenButton!: ElementRef<HTMLButtonElement>;
  @ViewChild('map') private mapHost!: ElementRef<HTMLDivElement>;
  @ViewChild('resultList') private resultList!: ElementRef<HTMLDivElement>;
  @ViewChild('placeHeading') private placeHeading?: ElementRef<HTMLHeadingElement>;
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  readonly groups = CATEGORY_GROUPS;
  readonly quickCategories = CATEGORY_GROUPS[0].categories.slice(0, 3);
  readonly radiusOptions = [250, 500, 1000, 2000, 5000];
  readonly minRadius = MIN_RADIUS;
  readonly maxRadius = MAX_RADIUS;
  readonly maxLatitude = MAX_LATITUDE;

  point: Point;
  latitude: number | null;
  longitude: number | null;
  radius: number | null = 1000;
  category = this.quickCategories[0];
  places: Place[] = [];
  filteredPlaces: Place[] = [];
  subtypeOptions: string[] = [];
  nameFilter = '';
  subtypeFilter = '';
  selected?: Place;
  selectedDetails?: ReturnType<typeof placeDetails>;
  page = 0;
  searching = false;
  searched = false;
  locating = false;
  error = '';
  locationMessage = '';
  tileError = false;
  expanded = false;
  private map?: L.Map;
  private origin?: L.Marker;
  private area?: L.Circle;
  private pins?: L.LayerGroup;
  private activePin?: L.CircleMarker;
  private request?: AbortController;
  private resize?: ResizeObserver;
  private locationRequest = 0;
  private readonly cache = new Map<string, { expires: number; places: Place[] }>();
  private readonly markers = new Map<string, L.CircleMarker>();
  private readonly renderer = L.canvas({ padding: .3 });

  constructor(route: ActivatedRoute) {
    const lat = route.snapshot.queryParamMap.get('lat');
    const lon = route.snapshot.queryParamMap.get('lon');
    this.point = lat?.trim() && lon?.trim() && validPoint(Number(lat), Number(lon))
      ? { lat: Number(lat), lon: Number(lon) }
      : readNearbyLocation(this.document) ?? INITIAL_POINT;
    this.latitude = this.point.lat;
    this.longitude = this.point.lon;
  }

  ngAfterViewInit(): void {
    const map = this.map = L.map(this.mapHost.nativeElement, { zoomControl: false, preferCanvas: true, scrollWheelZoom: true });
    map.setView(this.latLng(this.point), 14);
    map.attributionControl.setPrefix(false);
    L.control.zoom({ position: 'topright', zoomInTitle: 'Acercar', zoomOutTitle: 'Alejar' }).addTo(map);
    L.control.scale({ imperial: false }).addTo(map);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).on('tileerror', () => this.tileError = true).on('tileload', () => this.tileError = false).addTo(map);
    this.area = L.circle(this.latLng(this.point), { radius: 1000, color: '#086963', weight: 2, fillColor: '#24a99b',
      fillOpacity: .15, interactive: false }).addTo(map);
    this.pins = L.layerGroup().addTo(map);
    this.origin = L.marker(this.latLng(this.point), {
      draggable: true, title: 'Punto de búsqueda', alt: 'Punto de búsqueda',
      icon: L.divIcon({ className: 'nearby-origin', html: '<span aria-hidden="true">⊕</span>', iconSize: [36, 36], iconAnchor: [18, 18] }),
    }).on('dragend', () => {
      const position = this.origin!.getLatLng().wrap();
      this.choosePoint(position.lat, position.lng);
    }).addTo(map);
    map.on('click', (event: L.LeafletMouseEvent) => {
      const position = event.latlng.wrap();
      this.choosePoint(position.lat, position.lng);
    });
    this.updateArea();
    this.fitArea();
    this.resize = new ResizeObserver(() => map.invalidateSize({ pan: false }));
    this.resize.observe(this.mapHost.nativeElement);
  }

  ngOnDestroy(): void {
    this.request?.abort();
    this.locationRequest++;
    this.resize?.disconnect();
    this.map?.remove();
  }

  async toggleFullscreen(): Promise<void> {
    const root = this.workspaceRoot.nativeElement;
    if (this.expanded) {
      if (this.document.fullscreenElement === root) {
        await this.document.exitFullscreen().catch(() => undefined);
      } else {
        this.expanded = false;
      }
      return;
    }

    try {
      await root.requestFullscreen();
      this.syncFullscreen();
    } catch {
      this.expanded = true;
    }
  }

  @HostListener('document:fullscreenchange')
  syncFullscreen(): void {
    this.expanded = this.document.fullscreenElement === this.workspaceRoot?.nativeElement;
  }

  @HostListener('document:keydown.escape')
  exitExpandedView(): void {
    if (this.expanded && !this.document.fullscreenElement) {
      this.expanded = false;
      this.fullscreenButton.nativeElement.focus({ preventScroll: true });
    }
  }

  @HostListener('document:focusin', ['$event.target'])
  keepExpandedFocus(target: Node): void {
    if (this.expanded && !this.document.fullscreenElement && !this.workspaceRoot.nativeElement.contains(target)) {
      this.fullscreenButton.nativeElement.focus({ preventScroll: true });
    }
  }

  get visiblePlaces(): Place[] {
    return this.filteredPlaces.slice(this.page * PAGE_SIZE, (this.page + 1) * PAGE_SIZE);
  }

  get pageCount(): number {
    return Math.max(1, Math.ceil(this.filteredPlaces.length / PAGE_SIZE));
  }

  filterResults(name: string, subtype: string): void {
    this.nameFilter = name;
    this.subtypeFilter = subtype;
    const query = normalizeName(name.trim());
    this.filteredPlaces = this.places.filter(place =>
      (!query || normalizeName(place.name).includes(query)) && (!subtype || place.subtypes.includes(subtype)),
    );
    this.changePage(0);

    if (this.selected && !this.filteredPlaces.includes(this.selected)) this.clearSelection();
    const visibleIds = new Set(this.filteredPlaces.map(place => place.id));
    const pins = this.pins;
    if (!pins) return;
    for (const [id, marker] of this.markers) {
      if (visibleIds.has(id)) {
        if (!pins.hasLayer(marker)) pins.addLayer(marker);
      } else {
        pins.removeLayer(marker);
      }
    }
  }

  setCategory(category: ServiceCategory): void {
    if (this.category === category) return;
    this.category = category;
    this.resetResults();
  }

  setRadius(radius: number | null): void {
    this.radius = radius;
    this.resetResults();
    this.updateArea();
  }

  editCoordinates(): void {
    this.locationRequest++;
    this.locating = false;
    this.locationMessage = '';
    this.resetResults();
    if (validPoint(this.latitude, this.longitude) && this.longitude !== null) {
      this.point = { lat: this.latitude, lon: this.longitude };
      saveNearbyLocation(this.document, this.point);
      this.updateArea();
    }
  }

  useMapCentre(): void {
    const centre = this.map?.getCenter().wrap();
    if (centre) this.choosePoint(centre.lat, centre.lng);
  }

  locate(): void {
    if (!navigator.geolocation) {
      this.locationMessage = 'La ubicación no está disponible. Puedes elegir un punto en el mapa.';
      return;
    }
    const request = ++this.locationRequest;
    this.locating = true;
    this.locationMessage = '';
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (request !== this.locationRequest) return;
      if (!validPoint(coords.latitude, coords.longitude)) {
        this.locating = false;
        this.locationMessage = 'La ubicación queda fuera de la zona que puede representar el mapa.';
        return;
      }
      this.choosePoint(coords.latitude, coords.longitude);
      this.locationMessage = `Ubicación aproximada (±${Math.round(coords.accuracy)} m).`;
      this.fitArea();
    }, ({ code }) => {
      if (request !== this.locationRequest) return;
      this.locating = false;
      this.locationMessage = code === 1 ? 'Permiso de ubicación denegado. Puedes elegir el punto en el mapa.' :
        'No se pudo obtener tu ubicación. Puedes elegir el punto en el mapa.';
    }, { timeout: 10000, maximumAge: 30000 });
  }

  async search(): Promise<void> {
    if (this.searching) return;
    if (!validPoint(this.latitude, this.longitude) || this.longitude === null) {
      this.error = 'Introduce una latitud entre −85 y 85 y una longitud entre −180 y 180.';
      return;
    }
    const radius = this.radius;
    if (radius === null || !Number.isInteger(radius) || radius < MIN_RADIUS || radius > MAX_RADIUS) {
      this.error = 'Introduce un radio de 50 a 10 000 metros en metros enteros.';
      return;
    }
    this.point = { lat: this.latitude, lon: this.longitude };
    saveNearbyLocation(this.document, this.point);
    const query: NearbyQuery = { point: this.point, radius, category: this.category };
    this.resetResults();
    this.updateArea();
    this.fitArea();
    const key = postpassQuery(query);
    const cached = this.cache.get(key);
    if (cached && cached.expires > Date.now()) {
      this.showResults(cached.places);
      return;
    }
    const controller = this.request = new AbortController();
    this.searching = true;
    const timeout = setTimeout(() => controller.abort(), 33000);
    try {
      const places = await fetchPlaces(query, controller.signal);
      if (this.request !== controller) return;
      if (this.cache.size >= 8) this.cache.delete(this.cache.keys().next().value!);
      this.cache.set(key, { places, expires: Date.now() + 300000 });
      this.showResults(places);
    } catch (error) {
      if (this.request !== controller) return;
      this.error = controller.signal.aborted ? 'La consulta ha tardado demasiado. Inténtalo con un radio menor.' :
        error instanceof Error && !(error instanceof TypeError || error instanceof SyntaxError) ? error.message :
        'No se pudo conectar con OpenStreetMap. Comprueba la conexión e inténtalo de nuevo.';
    } finally {
      clearTimeout(timeout);
      if (this.request === controller) {
        this.request = undefined;
        this.searching = false;
      }
    }
  }

  cancel(): void {
    this.resetResults();
  }

  select(place: Place, openMap = true): void {
    this.clearSelection();
    this.selected = place;
    this.selectedDetails = placeDetails(place);
    this.activePin = this.markers.get(place.id);
    this.activePin?.setStyle({ radius: 9, weight: 3, color: '#fff', fillColor: '#a23f16' }).bringToFront();
    if (openMap) this.map?.panInside(this.latLng(place), { padding: [42, 42], animate: false });
    afterNextRender(() => {
      if (this.selected !== place) return;
      const heading = this.placeHeading?.nativeElement;
      heading?.focus({ preventScroll: true });
      const card = heading?.closest('section');
      if (!card) return;
      if (this.expanded) card.scrollTop = 0;
      else card.scrollIntoView({ block: 'start', behavior: 'instant' });
    }, { injector: this.injector });
  }

  private clearSelection(): void {
    this.activePin?.setStyle({ radius: 5, weight: 1.5, color: '#fff', fillColor: '#155e75' });
    this.activePin = undefined;
    this.selected = undefined;
    this.selectedDetails = undefined;
  }

  goToMap(): void {
    this.mapHost.nativeElement.scrollIntoView({ block: 'nearest' });
    this.mapHost.nativeElement.focus({ preventScroll: true });
  }

  changePage(page: number): void {
    this.page = page;
    this.resultList.nativeElement.scrollTop = 0;
  }

  distance(metres: number): string {
    return metres < 1000 ? `${Math.round(metres)} m` : `${DISTANCE_FORMAT.format(metres / 1000)} km`;
  }

  fitArea(): void {
    if (!this.map || !this.area) return;
    this.map.fitBounds(this.area.getBounds(), { padding: [34, 34], maxZoom: 17, animate: false });
  }

  private choosePoint(lat: number, lon: number): void {
    this.latitude = Number(Math.max(-MAX_LATITUDE, Math.min(MAX_LATITUDE, lat)).toFixed(6));
    this.longitude = Number(lon.toFixed(6));
    this.editCoordinates();
  }

  private updateArea(): void {
    this.origin?.setLatLng(this.latLng(this.point));
    this.area?.setLatLng(this.latLng(this.point)).setRadius(Math.max(MIN_RADIUS, Math.min(MAX_RADIUS, this.radius ?? 1000)));
  }

  private resetResults(): void {
    const request = this.request;
    this.request = undefined;
    request?.abort();
    this.searching = false;
    this.searched = false;
    this.error = '';
    this.places = [];
    this.filteredPlaces = [];
    this.subtypeOptions = [];
    this.nameFilter = '';
    this.subtypeFilter = '';
    this.page = 0;
    this.clearSelection();
    this.markers.clear();
    this.pins?.clearLayers();
  }

  private showResults(places: Place[]): void {
    this.places = places;
    this.filteredPlaces = places;
    this.subtypeOptions = [...new Set(places.flatMap(place => place.subtypes))]
      .sort((a, b) => a.localeCompare(b, 'es'));
    this.searched = true;
    places.forEach(place => {
      const marker = L.circleMarker(this.latLng(place), { renderer: this.renderer, radius: 5, weight: 1.5,
        color: '#fff', fillColor: '#155e75', fillOpacity: .95, bubblingMouseEvents: false });
      const label = document.createElement('span');
      label.textContent = [place.name, ...place.subtypes].join(' · ');
      marker.bindTooltip(label);
      marker.on('click', () => {
        const index = this.filteredPlaces.indexOf(place);
        if (index < 0) return;
        this.changePage(Math.floor(index / PAGE_SIZE));
        this.select(place, false);
      });
      this.markers.set(place.id, marker);
      this.pins?.addLayer(marker);
    });
  }

  private latLng(point: Point): L.LatLngTuple {
    const lon = point.lon + 360 * Math.round((this.point.lon - point.lon) / 360);
    return [point.lat, lon];
  }
}
