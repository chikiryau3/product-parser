export enum ProductParserErrors {
  noJsonLd = 'json+ld data not found',
  cannotParseJsonLd = 'can not parse json+ld content',
  noJsonLdSchema = 'json+ld schema not found',
  invalidJsonLd = 'invalid json+ld',
  invalidJsonLdSchema = 'invalid json+ld schema',
}

export type ValidationErrorData = { json: any; errors: any[] };

export class InvalidJsonLdSchema extends Error {
  constructor(private errors: ValidationErrorData[]) {
    super(ProductParserErrors.invalidJsonLdSchema);
  }

  static isIt(err: unknown): err is InvalidJsonLdSchema {
    return err instanceof InvalidJsonLdSchema;
  }

  get validationErrors() {
    return this.errors;
  }

  toString() {
    if (this.errors.length === 0) {
      // @ts-expect-error product json not found
      this.errors.push('No json with apropriate type' as ValidationErrorData);
    }
    return JSON.stringify({ message: this.message, errors: this.errors });
  }
}

export class CannotParseJsonLd extends Error {
  constructor(private rawData: string[]) {
    super(ProductParserErrors.invalidJsonLd);
  }

  static isIt(err: unknown): err is CannotParseJsonLd {
    return err instanceof CannotParseJsonLd;
  }

  get rawJson() {
    return this.rawData;
  }

  toString() {
    return JSON.stringify({ message: this.message, rawJson: this.rawData });
  }
}

export class NoJsonLdError extends Error {
  constructor() {
    super(ProductParserErrors.noJsonLd);
  }

  static isIt(err: unknown): err is NoJsonLdError {
    return err instanceof NoJsonLdError;
  }
}

export function isProductParserError(
  error: unknown
): error is ProductParserErrors {
  for (const key in ProductParserErrors) {
    const val = ProductParserErrors[key as keyof typeof ProductParserErrors];
    if ((error as Error).message === val) {
      return true;
    }
  }

  return false;
}
