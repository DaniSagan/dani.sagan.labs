import { RandomDiscoveryComponent } from '../../shared/random-discovery/random-discovery.component';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-tools-home',
  standalone: true,
  imports: [RandomDiscoveryComponent, RouterLink],
  templateUrl: './tools-home.component.html',
  styleUrl: './tools-home.component.css',
})
export class ToolsHomeComponent {
  readonly groups = [
    {
      title: 'Representar y explorar',
      description: 'De una expresión a una imagen: descubre formas, relaciones y movimiento.',
      tools: [
        { route: 'latex-editor', name: 'LaTeX Studio', symbol: '∑', description: 'Crea fórmulas con edición visual y LaTeX sincronizados, un teclado matemático y exportación a imágenes.' },
        { route: 'graph-plotter', name: 'Graficador de funciones', symbol: 'ƒ(x)', description: 'Representa funciones y compara sus gráficas para explorar cómo cambian.' },
        { route: 'implicit-curve-graph', name: 'Curvas implícitas', symbol: 'F(x,y)', description: 'Explora curvas definidas por ecuaciones y descubre una galería de formas.' },
        { route: 'vector-field', name: 'Campos vectoriales y dinámica', symbol: '↗', description: 'Visualiza campos y trayectorias para investigar el comportamiento de sistemas dinámicos.' },
      ],
    },
    {
      title: 'Calcular y experimentar',
      description: 'Pon a prueba una idea, modifica los datos y observa el resultado.',
      tools: [
        { route: 'sound-studio', name: 'Estudio sonoro', symbol: 'fᵝ', description: 'Mezcla ruidos de colores y ondas, explora su espectro y programa un apagado gradual.' },
        { route: 'linear-algebra', name: 'Álgebra lineal', symbol: 'Ax=b', description: 'Resuelve sistemas, trabaja con fracciones exactas y visualiza transformaciones del plano.' },
        { route: 'probability-lab', name: 'Probabilidad y estadística', symbol: 'P(A)', description: 'Explora distribuciones, simula experimentos y contrasta tus predicciones con los datos.' },
        { route: 'prime-decomposition', name: 'Factorización en primos', symbol: 'pⁿ', description: 'Descompón números enteros en factores primos y examina su estructura.' },
        { route: 'pi-decimals', name: 'Decimales de π', symbol: 'π', description: 'Calcula cifras de la constante y explora su expansión decimal.' },
      ],
    },
    {
      title: 'Del modelo al mundo',
      description: 'Utiliza las matemáticas para orientarte en el espacio y en el tiempo.',
      tools: [
        { route: 'sun-position', name: 'Posición solar', symbol: '☀', description: 'Consulta la posición del Sol para una ubicación y un momento determinados.' },
        { route: 'interior-planner', name: 'Editor de interiores 2D', symbol: '⌑', description: 'Diseña habitaciones y alzados con medidas reales, crea muebles y guarda tus distribuciones en este navegador.' },
        { route: 'travel-planner', name: 'Planificador de viajes', symbol: '◎', description: 'Explora destinos y organiza tu recorrido sobre el mapa.' },
        { route: 'nearby-services', name: 'Servicios cerca de ti', symbol: '⌖', description: 'Encuentra tiendas, restaurantes y otros servicios alrededor de un punto con OpenStreetMap.' },
      ],
    },
  ];
  readonly toolCount = this.groups.reduce((total, group) => total + group.tools.length, 0);
}
