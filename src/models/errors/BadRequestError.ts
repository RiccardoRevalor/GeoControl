import { AppError } from "@errors/AppError";

export class BadRequestError extends AppError {
  constructor(message: string) {
    super(message, 400);
    this.name = "BadRequest"; //without "Error" suffix, exactly like the swagger spec
  }
}