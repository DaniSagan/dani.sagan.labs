import { Component } from '@angular/core';
import { NavbarSubsection } from 'src/app/shared/content/navbar-subsection';
import { SectionNavbarComponent } from 'src/app/shared/section-navbar/section-navbar.component';

@Component({
  selector: 'app-tools-navbar',
  templateUrl: './tools-navbar.component.html',
  styleUrl: './tools-navbar.component.css',
  standalone: true,
  imports: [SectionNavbarComponent],
})
export class ToolsNavbarComponent {
  readonly sidebarId = 'sidebar-toggle-tools';
  readonly sections: NavbarSubsection[] = [{
    name: 'Otros',
    items: [
      { name: 'Todas las herramientas', route: '' },
      { name: 'Estudio sonoro', route: 'sound-studio' },
      { name: 'Editor de interiores 2D', route: 'interior-planner' },
      { name: 'Editor de fórmulas LaTeX', route: 'latex-editor' },
      { name: 'Factorización en primos', route: 'prime-decomposition' },
      { name: 'Graficador de funciones', route: 'graph-plotter' },
      { name: 'Calculadora de decimales de pi', route: 'pi-decimals' },
      { name: 'Graficador de curvas implícitas', route: 'implicit-curve-graph' },
      { name: 'Campos vectoriales y dinámica', route: 'vector-field' },
      { name: 'Calculadora de posición solar', route: 'sun-position' },
      { name: 'Planificador de viajes', route: 'travel-planner' },
      { name: 'Servicios cerca de ti', route: 'nearby-services' },
      { name: 'Laboratorio de álgebra lineal', route: 'linear-algebra' },
      { name: 'Laboratorio de probabilidad y estadística', route: 'probability-lab' }
    ]
  }];
}
