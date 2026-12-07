├── package.json
├── tsconfig.json
├── webpack.config.js
├── dist/
│   ├── jscore/parser.bundle.js
│   ├── browser/parser.browser.js
│   └── browser-html/parser.browser.inline.html
├── src/
│   ├── index.ts           # основной entry point (экспорт parse)
│   ├── parser.ts          # основная логика парсинга HTML
│   ├── schemas/
│   │   └── product.json   # JSON-схемы
│   └── types/
│       └── product.d.ts   # типы для результата парсинга
├── test/
│   ├── sample.html        # тестовый HTML для проверки
│   └── parser.test.ts     # юнит-тесты (Jest / vitest)
