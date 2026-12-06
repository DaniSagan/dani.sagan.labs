import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { GraphPlotterComponent } from '../tools/graph-plotter/graph-plotter.component';
import { PrimeDecompositionArticleComponent } from '../tools/prime-decomposition-article/prime-decomposition-article.component';
import { ToolsContentComponent } from './tools-content/tools-content.component';
import { PiDecimalComponent } from './pi-decimal/pi-decimal.component';
import { ImplicitCurveGraphToolComponent } from './implicit-curve-graph-tool/implicit-curve-graph-tool.component';
import { SunPositionComponent } from './sun-position/sun-position.component';
import { TravelPlannerComponent } from './travel-planner/travel-planner.component';

const routes: Routes = [
  { path: '', component: ToolsContentComponent, children: [
      { path: '', pathMatch: 'full', title: 'Herramientas · DaniSagan Labs', loadComponent: () => import('./tools-home/tools-home.component').then(m => m.ToolsHomeComponent) },
      { path: 'graph-plotter', component: GraphPlotterComponent },
      { path: 'sound-studio', title: 'Estudio sonoro · DaniSagan Labs', loadComponent: () => import('./sound-studio/sound-studio.component').then(m => m.SoundStudioComponent) },
      { path: 'interior-planner', title: 'Editor de interiores 2D · DaniSagan Labs', loadComponent: () => import('./interior-planner/interior-planner.component').then(m => m.InteriorPlannerComponent) },
      { path: 'latex-editor', title: 'LaTeX Studio · DaniSagan Labs', loadComponent: () => import('./latex-editor/latex-editor.component').then(m => m.LatexEditorComponent) },
      { path: 'prime-decomposition', component: PrimeDecompositionArticleComponent },
      { path: 'pi-decimals', component: PiDecimalComponent },
      { path: 'implicit-curve-graph', component: ImplicitCurveGraphToolComponent },
      { path: 'vector-field', loadComponent: () => import('./vector-field/vector-field.component').then(m => m.VectorFieldComponent) },
      { path: 'linear-algebra', loadComponent: () => import('./linear-algebra/linear-algebra.component').then(m => m.LinearAlgebraComponent) },
      { path: 'probability-lab', loadComponent: () => import('./probability-lab/probability-lab.component').then(m => m.ProbabilityLabComponent) },
      { path: 'sun-position', component: SunPositionComponent },
      { path: 'travel-planner', component: TravelPlannerComponent },
      { path: 'nearby-services', title: 'Servicios cerca de ti · DaniSagan Labs', loadComponent: () => import('./nearby-services/nearby-services.component').then(m => m.NearbyServicesComponent) }
    ]
  }
];
@NgModule({
  imports: [ RouterModule.forChild(routes) ],
  exports: [ RouterModule]
})
export class ToolsRoutingModule { }
