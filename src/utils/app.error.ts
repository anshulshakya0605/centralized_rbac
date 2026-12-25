import { HttpStatusCode } from "../shared/constants/httpStatus.constant";


export class AppError extends Error {
  public readonly statusCode: HttpStatusCode;
  public readonly isOperational: boolean;
  public readonly errorCode?: string;

  constructor(
    statusCode: HttpStatusCode,
    message: string,
    errorCode?: string,
    isOperational = true
  ) {
    super(message);

    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.isOperational = isOperational;

    Error.captureStackTrace(this, this.constructor)
  }

}