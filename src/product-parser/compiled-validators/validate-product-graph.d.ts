import type { ProductGraph } from '../compiled-types/product-graph';
import type { ValidateFunction } from 'ajv';

declare const validateProductGraph: ValidateFunction<ProductGraph>;

export default validateProductGraph;
