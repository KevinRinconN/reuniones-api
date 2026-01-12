export class ApiResponse<T> {
  success: boolean; // indica si la operación fue exitosa
  message?: string; // mensaje opcional, por ejemplo "User logged in"
  data?: T; // payload genérico
  errors?: any; // información de error si aplica
}
