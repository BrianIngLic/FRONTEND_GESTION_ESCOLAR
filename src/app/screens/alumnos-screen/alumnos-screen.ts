import { Component, OnInit, ViewChild } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { MatTableDataSource } from '@angular/material/table';
import { DatosAlumno } from '../../interfaces/usuarios-interfaces';
import { MatPaginator } from '@angular/material/paginator';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { AlumnosService } from '../../services/alumnos-service';
import { NotificationService } from '../../services/tools/notification-service';
import { AuthServices } from '../../services/auth-services';
import { MatSort } from '@angular/material/sort';
import { EliminarUserModal } from '../../modals/eliminar-user-modal/eliminar-user-modal';

@Component({
  selector: 'app-alumnos-screen',
  imports: [
    ...SHARED_IMPORTS
  ],
  templateUrl: './alumnos-screen.html',
  styleUrl: './alumnos-screen.scss',
})

export class AlumnosScreen {
  public name_user: string = '';
  public rol: string = '';
  public lista_alumnos: any[] = [];

  public displayedColumns: string[] = [
    'clave_alumno',
    'nombre',
    'email',
    'fecha_nacimiento',
    'telefono',
    'curp',
    'direccion',
    'sexo',
    'carreras',
    'editar',
    'eliminar'
  ];

  dataSource = new MatTableDataSource<DatosAlumno>([]);

  @ViewChild(MatPaginator, { static: false }) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private authService: AuthServices,
    private AlumnosService: AlumnosService,
    private notificationService: NotificationService,
    private router: Router,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.name_user = this.authService.getUserCompleteName();
    this.rol = this.authService.getUserGroup();

    this.dataSource.filterPredicate = (data, filter) => {
      const nombreCompleto = (
        data.first_name + ' ' + data.last_name
      ).toLowerCase();

      return nombreCompleto.includes(filter);
    };

    this.obtenerAlumnos();
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    this.dataSource.sortingDataAccessor = (item, property) => {
      switch (property) {
        case 'clave_alumno':
          return Number(item.clave_alumno);

        case 'nombre':
          return (item.first_name + ' ' + item.last_name).toLowerCase();

        default:
          return (item as any)[property];
      }
    };
  }

  ngAfterViewChecked() {
    if (this.sort && this.dataSource.sort !== this.sort) {
      this.dataSource.sort = this.sort;
    }

  }


  public obtenerAlumnos(): void {
    this.AlumnosService.obtenerListaAlumnos().subscribe({
      next: (response) => {
        this.lista_alumnos = response;

        if (this.lista_alumnos.length > 0) {
          this.lista_alumnos.forEach((usuario) => {
            usuario.first_name = usuario.user.first_name;
            usuario.last_name = usuario.user.last_name;
            usuario.email = usuario.user.email;
          });
        }


        this.dataSource.data = this.lista_alumnos as DatosAlumno[];


       

        setTimeout(() => {
          this.dataSource.sort = this.sort;
          this.dataSource.paginator = this.paginator;
        });

      },
      error: () => {
        this.notificationService.error('No se pudo obtener la lista de Alumnos');
      }
    });
  }

  public goEditar(idUser: number) {
    this.router.navigate(['/registro-usuarios', 'alumno', idUser]);
  }

  public delete(idUser: number) { 
     // Se obtiene el ID del usuario en sesión, es decir, quien intenta eliminar al administrador
      const idUserSession = Number(this.authService.getUserId());
  
      // Si el usuario en sesión es el mismo que el administrador que se intenta eliminar, se muestra un mensaje de error
      if (idUserSession === idUser) {
        this.notificationService.error('No puedes eliminar tu propia cuenta de alumno.');
        return;
      }

      //Si el usuario no es administrador, se cancela la eliminacion
      if (this.rol !== 'administrador') {
        this.notificationService.error('No tienes permisos para eliminar un alumno.');
        return;
      }
  
      // Si el usuario en sesión es diferente al administrador que se intenta eliminar o es cualquier otro usuario, abrimos el modal de confirmación para eliminar al administrador
      const dialogRef = this.dialog.open(EliminarUserModal, {
        data: { id: idUser, rol: 'alumno' }, // Se pasan valores a través del componente
        height: '288px',
        width: '328px',
      });
  
      //Después de cerrar el modal, se actualiza la lista de alumnos para reflejar los cambios
      dialogRef.afterClosed().subscribe(result => {
        if (result.isDelete) {
          this.obtenerAlumnos();
        } else {
          this.notificationService.error("Alumno no se ha podido eliminar.");
        }
      });
  }



  applyFilter(event: Event) {
    const filtro = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filtro.trim().toLowerCase();
  }
}
