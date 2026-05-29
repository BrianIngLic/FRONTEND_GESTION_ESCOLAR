import { Component, OnInit, ViewChild } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import DatalabelsPlugin from 'chartjs-plugin-datalabels';
import { BaseChartDirective } from 'ng2-charts';
import { AdministradoresService } from '../../services/administradores-service';
import { NotificationService } from '../../services/tools/notification-service';

@Component({
  selector: 'app-graficas-screen',
  imports: [
    ...SHARED_IMPORTS
  ],
  templateUrl: './graficas-screen.html',
  styleUrl: './graficas-screen.scss',
})
export class GraficasScreen implements OnInit{
  //Agregar chartjs-plugin-datalabels
  //Variables

  public total_user: any = {
    administradores: 0,
    maestros: 0,
    alumnos: 0
  };

  //Histograma
  lineChartData = {
    labels: ["Administradores", "Maestros", "Alumnos"],
    datasets: [
      {
        data:[0, 0, 0],
        label: 'Registro de usuarios',
        backgroundColor:[
          '#F88406',
          '#FCFF44',
          '#82D3FB'
        ]
      }
    ]
  }
  lineChartOption = {
    responsive:false
  }
  lineChartPlugins = [ DatalabelsPlugin ];

  //Barras
  barChartData = {
    labels: ["Administradores", "Maestros", "Alumnos"],
    datasets: [
      {
        data:[0, 0, 0],
        label: 'Eventos Académicos',
        backgroundColor: [
          '#F88406',
          '#FCFF44',
          '#82D3FB',
        ]
      }
    ]
  }
  barChartOption = {
    responsive:false
  }
  barChartPlugins = [ DatalabelsPlugin ];

  //Circular
  pieChartData = {
    labels: ["Administradores", "Maestros", "Alumnos"],
    datasets: [
      {
        data:[0, 0, 0],
        label: 'Registro de usuarios',
        backgroundColor: [
          '#FCFF44',
          '#F1C8F2',
          '#31E731'
        ]
      }
    ]
  }
  pieChartOption = {
    responsive:false
  }
  pieChartPlugins = [ DatalabelsPlugin ];

  // Doughnut
  doughnutChartData = {
    labels: ["Administradores", "Maestros", "Alumnos"],
    datasets: [
      {
        data:[0, 0, 0],
        label: 'Registro de usuarios',
        backgroundColor: [
          '#F88406',
          '#FCFF44',
          '#31E7E7'
        ]
      }
    ]
  }
  doughnutChartOption = {
    responsive:false
  }
  doughnutChartPlugins = [ DatalabelsPlugin ];

  @ViewChild('lineChart', { read: BaseChartDirective }) lineChart?: BaseChartDirective;
  @ViewChild('barChart', { read: BaseChartDirective }) barChart?: BaseChartDirective;
  @ViewChild('pieChart', { read: BaseChartDirective }) pieChart?: BaseChartDirective;
  @ViewChild('doughnutChart', { read: BaseChartDirective }) doughnutChart?: BaseChartDirective;

  constructor(
    private notificationService: NotificationService,
    private administradoresServices: AdministradoresService
  ) { }

  ngOnInit(): void {
    this.obtenerTotalUsers();
  }

  // Función para obtener el total de usuarios registrados
  public obtenerTotalUsers(){
    this.administradoresServices.getTotalUsuarios().subscribe(
      (response)=>{
        // Mapear posibles nombres de clave desde el backend a los que usa el frontend
        const administradores = response.total_admins ?? 0;
        const maestros = response.total_maestros ?? 0;
        const alumnos = response.total_alumnos ?? 0;

        this.total_user = {
          administradores,
          maestros,
          alumnos
        };

        console.log("Total de usuarios: ", this.total_user);
        this.actualizarTotalUsers();
        this.notificationService.success("Total de usuarios registrados por cada rol obtenido correctamente");
      }, (error)=>{
        this.notificationService.error("No se pudo obtener el total de cada rol de usuarios");
      }
    );
  }

  public actualizarTotalUsers(){
    const usuariosData = [
      this.total_user.administradores,
      this.total_user.maestros,
      this.total_user.alumnos
    ];

    this.lineChartData.datasets[0].data = usuariosData;

    this.pieChartData.datasets[0].data=usuariosData;

    this.barChartData.datasets[0].data=usuariosData;

    this.doughnutChartData.datasets[0].data=usuariosData;
    
    // Forzar actualización de los charts
    setTimeout(() => {
      this.lineChart?.update();
      this.pieChart?.update();
      this.doughnutChart?.update();
      this.barChart?.update();
    }, 0);
  }

}
