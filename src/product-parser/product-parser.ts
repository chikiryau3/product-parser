import Ajv, { JSONSchemaType, type ValidateFunction } from 'ajv/dist/core';
import { type ProductJson } from './compiled-types/product';
import { type ProductGroupJson } from './compiled-types/product-group';
import { type ProductGraph } from './compiled-types/product-graph';

import { type Parser } from '../parser';
import {
  type ValidationErrorData,
  InvalidJsonLdSchema,
  CannotParseJsonLd,
  NoJsonLdError,
} from './errors';
import { postporcessProductData } from './data-extractors';

// import validateProduct from './compiled-validators/validate-product'
// import validateProductGroup from './compiled-validators/validate-product-group'
// import validateProductGraph from './compiled-validators/validate-product-graph'

import productSchema from './schemas/product.json';
import productGroupSchema from './schemas/product-group.json';
import productGraphSchema from './schemas/product-graph.json';
import offerSchema from './schemas/offer.json';
import imageSchema from './schemas/image.json';
import brandSchema from './schemas/brand.json';
import agregatedOfferSchema from './schemas/agregatedOffer.json';
import breadcrumblistSchema from './schemas/breadcrumblist.json';


export interface Price {
  price: number;
  priceRaw: any;
  currency?: string;
  isAvailable?: boolean;
}

export interface ParsedProduct {
  imageSrc?: string;
  brand?: string;
  name?: string;
  description?: string;
  price?: Price;
  size?: string;
}

function getProductValidator(): ValidateFunction<ProductJson> {
  const ajv = new Ajv({ allErrors: false, strict: false, logger: false, validateSchema: true, formats: {} });

  const validator = ajv
    .addSchema(offerSchema)
    .addSchema(agregatedOfferSchema)
    .addSchema(imageSchema)
    .addSchema(brandSchema)
    .compile(productSchema as unknown as JSONSchemaType<ProductJson>);

  return validator;
}

function getProductGroupValidator(): ValidateFunction<ProductGroupJson> {
  const ajv = new Ajv({ allErrors: false, strict: false, logger: false, validateSchema: true, formats: {} });

  const validator = ajv
    .addSchema(offerSchema)
    .addSchema(agregatedOfferSchema)
    .addSchema(imageSchema)
    .addSchema(brandSchema)
    .addSchema(productSchema)
    .compile(productGroupSchema as unknown as JSONSchemaType<ProductGroupJson>);

  return validator;
}

function getProductGraphValidator(): ValidateFunction<ProductGraph> {
  const ajv = new Ajv({ allErrors: false, strict: false, logger: false, validateSchema: true, formats: {} });

  const validator = ajv
    .addSchema(offerSchema)
    .addSchema(agregatedOfferSchema)
    .addSchema(imageSchema)
    .addSchema(brandSchema)
    .addSchema(productSchema)
    .addSchema(productGroupSchema)
    .addSchema(breadcrumblistSchema)
    .compile(productGraphSchema as unknown as JSONSchemaType<ProductGraph>);

  return validator;
}

export class ProductParser implements Parser<Document, ParsedProduct> {
  public static readonly kName = 'product-parser';

  constructor(
    private productValidator: ValidateFunction<ProductJson>,
    private productGroupValidator: ValidateFunction<ProductGroupJson>,
    private productGraphValidator: ValidateFunction<ProductGraph>
  ) {}

  public static createComponent(): ProductParser {
    return new ProductParser(getProductValidator(), getProductGroupValidator(), getProductGraphValidator());
    // return new ProductParser(validateProduct, validateProductGroup, validateProductGraph);
  }

  public parse(html: Document): ParsedProduct {
    const jsonLd = ProductParser.getJsonLd(html);

    const parsedJson = jsonLd
      .map((json) => {
        const cleanJson = json.replace(/[(\n)(\t)]/g, '');
        let parsed: any;
        try {
          const p = JSON.parse(cleanJson);
          if (Array.isArray(p)) {
            parsed = p.map(lowerize);
          } else {
            parsed = lowerize(p);
          }
        } catch (e) {
          parsed = null;
        }
        return parsed;
      })
      .filter((p) => p !== null);

    if (parsedJson.length === 0) {
      throw new CannotParseJsonLd(jsonLd);
    }

    const { valid, invalid } = this.validateJson(parsedJson);
    if (valid.length === 0) {
      throw new InvalidJsonLdSchema(invalid);
    }

    // sort by keys length in descending order to determine "most parsed" product
    const mostParsed = valid.sort((v1, v2) => Object.keys(v2).length - Object.keys(v1).length)[0];

    return postporcessProductData(mostParsed);
  }

  private validateJson(parsedJson: any[]): {
    valid: ProductJson[];
    invalid: ValidationErrorData[];
  } {
    const validData: ProductJson[] = [];
    const invalidData: ValidationErrorData[] = [];
    for (const jsonData of parsedJson) {
      if (Array.isArray(jsonData)) {
        const validated = this.validateJson(jsonData);
        validData.push(...validated.valid);
        invalidData.push(...validated.invalid);
      }

      if (this.validateProduct(jsonData)) {
        validData.push(jsonData);
      } else if (this.productGroupValidator(jsonData)) {
        validData.push(...this.unwindProductGroup(jsonData));
      } else if (this.validateProductGraph(jsonData)) {
        validData.push(...this.unwindProductGraph(jsonData));
      } else {
        if (
          ['Product', 'product', 'ProductGroup'].includes(jsonData['@type']) ||
          jsonData['@graph']
        ) {
          const errors = [];
          if (this.productValidator.errors) {
            errors.push(...this.productValidator.errors);
          }
          if (this.productGroupValidator.errors) {
            errors.push(...this.productGroupValidator.errors);
          }
          if (this.productGraphValidator.errors) {
            errors.push(...this.productGraphValidator.errors);
          }
          invalidData.push({
            json: jsonData,
            errors,
          });
        }
      }
    }

    return {
      valid: validData,
      invalid: invalidData,
    };
  }

  private validateProduct(jsonData: any): boolean {
    return this.productValidator(jsonData) && (jsonData as ProductJson)['@context'] !== undefined;
  }

  private validateProductGraph(jsonData: any): boolean {
    if (!this.productGraphValidator(jsonData)) {
      return false;
    }
    const parsed: ProductGraph = jsonData;
    return parsed['@graph'] !== undefined && parsed['@graph'].length != 0;
  }

  private unwindProductGraph(graph: ProductGraph): ProductJson[] {
    if (!graph['@graph']) {
      return [];
    }
    const result: ProductJson[] = [];
    for (const item of graph['@graph']) {
      const itemType = item['@type'];
      if (['Product', 'product'].includes(itemType)) {
        result.push(item as ProductJson);
        continue;
      }
      if (itemType === 'ProductGroup') {
        result.push(...this.unwindProductGroup(item as ProductGroupJson));
        continue;
      }
      // BreadcrumblistJson was added just for normal validation. So ignore it here
    }
    return result;
  }

  private unwindProductGroup(group: ProductGroupJson): ProductJson[] {
    const top_brand = group.brand;
    const top_name = group.name;
    const top_description = group.description;
    if (group.hasvariant !== undefined && group.hasvariant.length != 0) {
      for (const product of group.hasvariant) {
        product.brand = product.brand ?? top_brand;
        product.name = product.name ?? top_name;
        product.description = product.description ?? top_description;
      }
      return group.hasvariant;
    }
    if (group.hasVariant !== undefined && group.hasVariant.length != 0) {
      for (const product of group.hasVariant) {
        product.brand = product.brand ?? top_brand;
        product.name = product.name ?? top_name;
        product.description = product.description ?? top_description;
      }
      return group.hasVariant;
    }
    const product: ProductJson = {
      '@type': 'Product',
      name: top_name,
      brand: top_brand,
      description: top_description,
    };
    return [product];
  }

  private static getJsonLd(html: Document): string[] {
    const ldJsons = html.querySelectorAll('script[type="application/ld+json"]');
    const content = Array.from(ldJsons).map((p) => p.textContent).filter(notNull);

    if (content.length === 0) throw new NoJsonLdError();

    return content;
  }
}

function notNull<T>(value: T): value is Exclude<T, null> {
  return value !== null;
}

function lowerize(obj: Record<string, any>) {
  return Object.keys(obj).reduce((acc, k) => {
    acc[k.toLowerCase()] = obj[k];
    return acc;
  }, {} as Record<string, any>);
}
