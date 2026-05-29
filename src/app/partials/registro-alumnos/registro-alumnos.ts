import { Component, Input, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { ActivatedRoute,Router } from '@angular/router';
import { Location } from '@angular/common';
import { AlumnosService } from '../../services/alumnos-service';
import { NotificationService } from '../../services/tools/notification-service';

@Component({
  selector: 'app-registro-alumnos',
  imports: [
    ...SHARED_IMPORTS,
  ],
  templateUrl: './registro-alumnos.html',
  styleUrl: './registro-alumnos.scss',
})

export class RegistroAlumnos implements OnInit {
  @Input() rol:string = "";
  @Input() datos_user:any = {};
  @Input() redirectAfterRegister: 'login' | 'home' = 'login';

  public errors: any = {};
  public alumno: any = {};
  public editar:boolean = false;
  public idUser: number = 0;

  //Para contraseñas

  public hide_1: boolean = false;
  public hide_2: boolean = false;
  public inputType_1: string = 'password';
  public inputType_2: string = 'password';


  public materias:any[] = [
    {value: '1', nombre: 'Aplicaciones Web'},
    {value: '2', nombre: 'Programación 1'},
    {value: '3', nombre: 'Bases de datos'},
    {value: '4', nombre: 'Tecnologías Web'},
    {value: '5', nombre: 'Minería de datos'},
    {value: '6', nombre: 'Desarrollo móvil'},
    {value: '7', nombre: 'Estructuras de datos'},
    {value: '8', nombre: 'Administración de redes'},
    {value: '9', nombre: 'Ingeniería de Software'},
    {value: '10', nombre: 'Administración de S.O.'},
  ];

  public carreras: any[] = [
    {value: '1', viewValue: 'Licenciatura en Ciencias de la Computacion'},
    {value: '2', viewValue: 'Ingenieria en Ciencias de la Computacion'},
    {value: '3', viewValue: 'Ingeniería en Tecnologías de la Información'},
  ];

  public sexos: any[] = [
    {value: '1', viewValue: 'Masculino'},
    {value: '2', viewValue: 'Femenino'},
    {value: '3', viewValue: 'Prefiero no responder'},
  ];

  constructor(
    private router: Router,
    private location: Location,
    private alumnosService: AlumnosService,
    private notificationService: NotificationService,
    private activatedRoute: ActivatedRoute   
  ) { }


  public showPassword() {
    if (this.inputType_1 === 'password') {
      this.inputType_1 = 'text';
      this.hide_1 = true;
    }
    else {
      this.inputType_1 = 'password';
      this.hide_1 = false;
    }
  }

  public showPwdConfirmar()
  {
    if(this.inputType_2 === 'password'){
      this.inputType_2 = 'text';
      this.hide_2 = true;
    }
    else{
      this.inputType_2 = 'password';
      this.hide_2 = false;
    }
  }




  ngOnInit(){
    //Primero validamos si existe un rol y un id, si es así, estamos en modo edición y cargamos los datos del usuario a editar
    if(this.activatedRoute.snapshot.params['id'] !== undefined){
      this.editar = true;
      //Asignamos a nuestra variable global el valor del ID que viene por la URL
      this.idUser = this.activatedRoute.snapshot.params['id'];

      if (this.datos_user.materias_array) {
        if (typeof this.datos_user.materias_array === 'string') {
          this.datos_user.materias_array = JSON.parse(this.datos_user.materias_array);
        }
      }
      this.alumno = this.datos_user;
    
    }else{
      // Si no va a editar, entonces inicializamos el JSON para registro nuevo
      this.alumno= this.alumnosService.esquemaAlumno();
      this.alumno.rol = this.rol;
    }
  }

  public changeFecha(event :any){
    this.alumno.fecha_nacimiento = event.value.toISOString().split("T")[0];
  }

  public filterClaveInput(event: any) {
    const value = event.target.value;
    const filtered = value.replace(/[^0-9]/g, '');
    if (value !== filtered) {
      this.alumno.clave_alumno = filtered;
      event.target.value = filtered;
    }
  }

  public regresar(){
    this.location.back();
  }

  public registrar(){
    // Inicializo el objeto de errores para evitar que se muestren errores anteriores
    this.errors = {};
    console.log("Datos del alumno: ", this.alumno);

    // Validar datos y mostrar errores
    this.errors = this.alumnosService.validarAlumno(this.alumno, this.editar);
    //Verificamos si el objeto de errores está vacío, lo que indica que no hay errores de validación
    if(Object.keys(this.errors).length > 0){
      return;
    }

    // Validar si las contraseñas coinciden solo si no se está editando, ya que en la edición no es obligatorio cambiar la contraseña
    if(this.alumno.password === this.alumno.confirmar_password){
      this.alumnosService.registrarAlumno(this.alumno).subscribe({
        next: (response) => {
          this.notificationService.success("Alumno registrado exitosamente");
          console.log(response);
          //Si se registra correctamente, redirigimos al login
          this.router.navigate(['']);
        },
        error: (error) => {
          console.error("Error al registrar alumno: ", error);
          this.notificationService.error("Error al registrar alumno");
        }
      });
    }else{
      this.notificationService.error("Las contraseñas no coinciden");
      this.alumno.password="";
      this.alumno.confirmar_password="";
    }
  }

  public actualizar(){
    // Inicializo el objeto de errores para evitar que se muestren errores anteriores
    this.errors = {};
    this.errors = this.alumnosService.validarAlumno(this.alumno, this.editar);
    if(Object.keys(this.errors).length > 0){
      return;
    }   
    this.alumnosService.actualizarAlumno(this.alumno).subscribe({
      next: (response) => {
        this.notificationService.success("Alumno actualizado exitosamente");
        console.log(response);
        this.router.navigate(['/alumnos']);
      },
      error: (error) => {
        console.error("Error al actualizar alumno: ", error);
        this.notificationService.error("Error al actualizar alumno");
      }
    });
  }



  public uppercase(event: any) {
    event.target.value = event.target.value.toUpperCase();
    this.alumno.curp = event.target.value; 
  }


  public checkboxChange(event:any){
    if(event.checked){
      this.alumno.materias_array.push(event.source.value)
    }else{
      this.alumno.materias_array.forEach((materia: any, i: any) => {
        if(materia === event.source.value){
          this.alumno.materias_array.splice(i,1)
        }
      });
    }
  }

  public revisarSeleccion(nombre: string){
    if(this.alumno.materias_array){
      const busqueda = this.alumno.materias_array.find((element: string)=>element===nombre);
      if(busqueda !== undefined){
        return true;
      }else{
        return false;
      }
    }else{
      return false;
    }
  }

  // Función para los campos solo de datos alfabeticos
  public soloLetras(event: KeyboardEvent) {
    const charCode = event.key.charCodeAt(0);
    // Permitir solo letras (mayúsculas y minúsculas) y espacio
    if (
      !(charCode >= 65 && charCode <= 90) &&  // Letras mayúsculas
      !(charCode >= 97 && charCode <= 122) && // Letras minúsculas
      charCode !== 32                         // Espacio
    ) {
      event.preventDefault();
    }
  }

}


