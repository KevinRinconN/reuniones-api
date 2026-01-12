import { ApiResponse } from '../dtos/api-response.dto';

export class ResponseHandler {
  /**
   * Respuesta exitosa
   * @param message Mensaje opcional
   * @param data Datos a devolver
   */
  static success<T>(message: string, data?: T): ApiResponse<T> {
    return {
      success: true,
      message,
      data,
    };
  }
}
