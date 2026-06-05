export class AppError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Recurso no encontrado") {
    super(message, 404);
  }
}

export class ValidationError extends AppError {
  details?: unknown;
  constructor(message = "Datos inválidos", details?: unknown) {
    super(message, 400);
    this.details = details;
  }
}

export class AuthError extends AppError {
  constructor(message = "No autenticado") {
    super(message, 401);
  }
}

export class ConflictError extends AppError {
  constructor(message = "Conflicto") {
    super(message, 409);
  }
}

export class OutOfStockError extends AppError {
  constructor(message = "Stock insuficiente") {
    super(message, 409);
  }
}
