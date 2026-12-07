#!/usr/bin/env node

import { compileFromFile } from 'json-schema-to-typescript';
import { writeFileSync } from 'fs';

compileFromFile(
  './src/product-parser/schemas/product.json',
  {
    cwd: './src/product-parser/schemas',
  }
).then((ts) =>
  writeFileSync(
    './src/product-parser/compiled-types/product.d.ts',
    ts
  )
);

compileFromFile(
  './src/product-parser/schemas/product-group.json',
  {
    cwd: './src/product-parser/schemas',
  }
).then((ts) =>
  writeFileSync(
    './src/product-parser/compiled-types/product-group.d.ts',
    ts
  )
);

compileFromFile(
  './src/product-parser/schemas/product-graph.json',
  {
    cwd: './src/product-parser/schemas',
  }
).then((ts) =>
  writeFileSync(
    './src/product-parser/compiled-types/product-graph.d.ts',
    ts
  )
);
