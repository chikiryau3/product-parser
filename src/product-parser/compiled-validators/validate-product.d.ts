import type { Product } from '../compiled-types/product';
import type { ValidateFunction } from 'ajv';

declare const validateProduct: ValidateFunction<Product>;

export default validateProduct;
