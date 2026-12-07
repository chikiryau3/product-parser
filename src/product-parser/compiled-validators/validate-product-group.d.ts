import type { ProductGroup } from '../compiled-types/product-group';
import type { ValidateFunction } from 'ajv';

declare const validateProductGroup: ValidateFunction<ProductGroup>;

export default validateProductGroup;
