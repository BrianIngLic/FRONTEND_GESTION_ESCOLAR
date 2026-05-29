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
export class MaestrosService {

  constructor(
    private validatorService: ValidatorService,
    private errorService: ErrorsService,
    private http: HttpClient,
    private authServices: AuthServices

  ) { }

  public esquemaMaestro() {
    return {
      'rol': '',
      'id_trabajador': '',
      'first_name': '',
      'last_name': '',
      'email': '',
      'password': '',
      'confirmar_password': '',
      'fecha_nacimiento': '',
      'telefono': '',
      'rfc': '',
      'cubiculo': '',
      'area_investigacion': '',
      'campus': '',
      'sueldo': '',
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
  public validarMaestro(data: any, editar: boolean) {
    let error: any = {};

    if (!this.validatorService.required(data["id_trabajador"])) {
      error["id_trabajador"] = this.errorService.required;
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

    if (!this.validatorService.required(data["rfc"])) {
      error["rfc"] = this.errorService.required;
    } else if (!this.validatorService.minLen(data["rfc"], 12)) {
      error["rfc"] = this.errorService.min;
    } else if (!this.validatorService.maxLen(data["rfc"], 13)) {
      error["rfc"] = this.errorService.max;
    }

    if (!this.validatorService.required(data["telefono"])) {
      error["telefono"] = this.errorService.required;
    }

    if (!this.validatorService.required(data["cubiculo"])) {
      error["cubiculo"] = this.errorService.required;
    }

    if (!this.validatorService.required(data["area_investigacion"])) {
      error["area_investigacion"] = this.errorService.required;
    }

    if (!this.validatorService.required(data["campus"])) {
      error["campus"] = this.errorService.required;
    }
    
    if (!this.validatorService.required(data["sueldo"])) {
      error["sueldo"] = this.errorService.required;
    }

    if (!this.validatorService.required(data["materias_array"])) {
      error["materias_array"] = "Debes seleccionar materias para poder registrarte";
    }

    return error;
  }

  //Creamos la petición POST para registrar al maestro, esta función se llamará en el método registrar() del componente registro-maestro.ts
  public registrarMaestro(data: any): Observable<any> {
    const datosRegistro = { ...data };
    delete datosRegistro.confirmar_password;
    return this.http.post<any>(`${environment.url_api}/maestro/`, datosRegistro, { headers: this.getAuthHeaders() });
  }

  //Función para obtener la lista de maestros registrados
  public obtenerListaMaestros(): Observable<any> {
    return this.http.get<any>(`${environment.url_api}/lista-maestros/`, { headers: this.getAuthHeaders() });
  }
  
  //Creamos la petición GET para obtener los datos de un maestro por su id, esta función se llamará en el método obtenerUsuarioPorId() del componente registro-usuarios-screen.ts
  public obtenerMaestroPorId(id: number): Observable<any> {
    return this.http.get<any>(`${environment.url_api}/maestro/?id=${id}`, { headers: this.getAuthHeaders() });
  }

  public actualizarMaestro(data: any): Observable<any> {
    return this.http.put<any>(`${environment.url_api}/maestro/`, data, { headers: this.getAuthHeaders() });
  }

  //Función para eliminar un maestro por su ID, conectando con el backend
  public eliminarMaestro(id: number): Observable<any> {
    return this.http.delete<any>(`${environment.url_api}/maestro/?id=${id}`, { headers: this.getAuthHeaders() });
  }
}
