import { Injectable } from '@angular/core';
import { ErrorsService } from './tools/errors-service';
import { ValidatorService } from './tools/validator-service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthServices } from './auth-services';

@Injectable({
  providedIn: 'root',
})
export class AlumnosService {

  constructor(
    private validatorService: ValidatorService,
    private errorService: ErrorsService,
    private http: HttpClient,
    private authServices: AuthServices
  ) { }
  
  public esquemaAlumno() {
    return {
      'clave_alumno': '',
      'first_name': '',
      'last_name': '',
      'email': '',
      'password': '',
      'confirmar_password': '',
      'fecha_nacimiento': '',
      'telefono': '',
      'curp': '',
      'direccion': '',
      'sexo': '',
      'carreras': '',
      'materias_array': []
    }
  }

  /** Genera los HttpHeaders con el token de sesión si existe */
  private getAuthHeaders(): HttpHeaders {
    const token = this.authServices.getSessionToken();
    return token
      ? new HttpHeaders({ 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` })
      : new HttpHeaders({ 'Content-Type': 'application/json' });
  }

  //Validación para el formulario
  public validarAlumno(data: any, editar: boolean) {
    let error: any = {};

    if (!this.validatorService.required(data["clave_alumno"])) {
      error["clave_alumno"] = this.errorService.required;
    }

    if (!this.validatorService.required(data["first_name"])) {
      error["first_name"] = this.errorService.required;
    }

    if (!this.validatorService.required(data["last_name"])) {
      error["last_name"] = this.errorService.required;
    }

    if (!this.validatorService.required(data["email"])) {
      error["email"] = this.errorService.required;
    } else if (!this.validatorService.maxLen(data["email"], 40)) {
      error["email"] = this.errorService.max;
    } else if (!this.validatorService.email(data['email'])) {
      error['email'] = this.errorService.email;
    }

    if (!editar) {
      if (!this.validatorService.required(data["password"])) {
        error["password"] = this.errorService.required;
      }

      if (!this.validatorService.required(data["confirmar_password"])) {
        error["confirmar_password"] = this.errorService.required;
      }
    }

    if (!this.validatorService.required(data["fecha_nacimiento"])) {
      error["fecha_nacimiento"] = this.errorService.required;
    }

    if (!this.validatorService.required(data["curp"])) {
      error["curp"] = this.errorService.required;
    } else if (!this.validatorService.minLen(data["curp"], 12)) {
      error["curp"] = this.errorService.min;
    } else if (!this.validatorService.maxLen(data["curp"], 18)) {
      error["curp"] = this.errorService.max;
    }

    if (!this.validatorService.required(data["telefono"])) {
      error["telefono"] = this.errorService.required;
    }

    if (!this.validatorService.required(data["carreras"])) {
      error["carreras"] = this.errorService.required;
    }

    if (!this.validatorService.required(data["sexo"])) {
      error["sexo"] = this.errorService.required;
    }

    if (!this.validatorService.required(data["direccion"])) {
      error["direccion"] = this.errorService.required;
    }

    if (!this.validatorService.required(data["materias_array"])) {
      error["materias_array"] = "Debes seleccionar materias para poder registrarte";
    }

    return error;
  }

  //Creamos la petición POST para registrar al alumno
  public registrarAlumno(data: any): Observable<any> {
    const datosRegistro = { ...data };
    delete datosRegistro.confirmar_password;
    return this.http.post<any>(`${environment.url_api}/alumno/`, datosRegistro, { headers: this.getAuthHeaders() });
  }

    //Función para obtener la lista de alumnos registrados
  public obtenerListaAlumnos(): Observable<any> {
    return this.http.get<any>(`${environment.url_api}/lista-alumnos/`, { headers: this.getAuthHeaders() });
  }

  //Creamos la petición GET para obtener los datos de un alumno por su id, esta función se llamará en el método obtenerUsuarioPorId() del componente registro-usuarios-screen.ts
  public obtenerAlumnoPorId(id: number): Observable<any> {
    return this.http.get<any>(`${environment.url_api}/alumno/?id=${id}`, { headers: this.getAuthHeaders() });
  }

  public actualizarAlumno(data: any): Observable<any> {
    return this.http.put<any>(`${environment.url_api}/alumno/`, data, { headers: this.getAuthHeaders() });
  }

  //Función para eliminar un alumno, esta función se llamará en el método eliminar() dentro del modal eliminar-user-modal.ts
  public eliminarAlumno(id: number): Observable<any> {
    return this.http.delete<any>(`${environment.url_api}/alumno/?id=${id}`, { headers: this.getAuthHeaders() });
  }

}


