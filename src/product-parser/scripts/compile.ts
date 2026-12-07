import Ajv, { type JSONSchemaType, type ValidateFunction } from 'ajv';
import { type ProductJson } from '../compiled-types/product';
import * as fs from 'fs';

import productSchema from '../schemas/product.json';
import productGroupSchema from '../schemas/product-group.json';
import productGraphSchema from '../schemas/product-graph.json';
import offerSchema from '../schemas/offer.json';
import imageSchema from '../schemas/image.json';
import brandSchema from '../schemas/brand.json';
import agregatedOfferSchema from '../schemas/agregatedOffer.json';
import breadcrumblistSchema from '../schemas/breadcrumblist.json';

import standaloneCode from 'ajv/dist/standalone';
import type { ProductGroupJson } from '../compiled-types/product-group';
import type { ProductGraph } from '../compiled-types/product-graph';

function compileProductValidator() {
  const ajv = new Ajv({ code: { source: true, esm: true } });

  const validator = ajv
    .addSchema(offerSchema)
    .addSchema(agregatedOfferSchema)
    .addSchema(imageSchema)
    .addSchema(brandSchema)
    .compile(productSchema as unknown as JSONSchemaType<ProductJson>);

  const moduleCode = standaloneCode(ajv, validator);
  fs.writeFileSync('./src/product-parser/compiled-validators/validate-product.js', moduleCode);
}

function compileProductGroupValidator() {
  const ajv = new Ajv({ code: { source: true, esm: true } });

  const validator = ajv
    .addSchema(offerSchema)
    .addSchema(agregatedOfferSchema)
    .addSchema(imageSchema)
    .addSchema(brandSchema)
    .addSchema(productSchema)
    .compile(productGroupSchema as unknown as JSONSchemaType<ProductGroupJson>);

  const moduleCode = standaloneCode(ajv, validator);
  fs.writeFileSync('./src/product-parser/compiled-validators/validate-product-group.js', moduleCode);
}

function compileProductGraphValidator() {
  const ajv = new Ajv({ code: { source: true, esm: true } });

  const validator = ajv
    .addSchema(offerSchema)
    .addSchema(agregatedOfferSchema)
    .addSchema(imageSchema)
    .addSchema(brandSchema)
    .addSchema(productSchema)
    .addSchema(productGroupSchema)
    .addSchema(breadcrumblistSchema)
    .compile(productGraphSchema as unknown as JSONSchemaType<ProductGraph>);

  const moduleCode = standaloneCode(ajv, validator);
  fs.writeFileSync('./src/product-parser/compiled-validators/validate-product-graph.js', moduleCode);
}

compileProductValidator();
compileProductGroupValidator();
compileProductGraphValidator();
