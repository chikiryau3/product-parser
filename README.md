# Product Parser

TypeScript-парсер карточек товара. Извлекает название, описание, бренд, размер, изображение, цену и наличие из HTML-страницы. Вызывающий код передаёт URL и готовую HTML-разметку.

## Установка и сборка

```sh
npm ci
npm run build
```

| Среда | Артефакт | Команда отдельной сборки |
| --- | --- | --- |
| Node.js и JavaScriptCore | `dist/jscore/parser.bundle.js` | `npm run build:jscore` |
| Браузер | `dist/browser/parser.browser.js` | `npm run build:browser` |
| HTML со встроенным скриптом | `dist/browser-html/parser.browser.inline.html` | `npm run build:browser:html` |

## Использование

### Node.js

Пример для скрипта в корне проекта после сборки.

```js
const { parse } = require('.');

const link = 'https://shop.example/catalog/cup';
const html = `
  <meta property="og:title" content="Кружка">
  <meta property="og:image" content="./cup.jpg">
  <meta property="product:price:amount" content="12.50">
  <meta property="product:price:currency" content="EUR">
`;

const product = parse(link, html);

console.log(product.name); // Кружка
console.log(product.imageSrc); // https://shop.example/catalog/cup.jpg
console.log(product.price?.price, product.price?.currency); // 12.5 EUR
```

### Браузер

Подключи собранный скрипт на странице и вызови `ParserLib.parse(link, html)`.

```html
<script src="./dist/browser/parser.browser.js"></script>
<script>
  const product = ParserLib.parse(
    'https://shop.example/catalog/cup',
    '<meta property="og:title" content="Кружка">'
  );
  console.log(product.name); // Кружка
</script>
```

В HTML-артефакте со встроенным скриптом функция доступна как `globalThis.parse`.

### JavaScriptCore

Выполни `dist/jscore/parser.bundle.js` в контексте JavaScriptCore и вызови `globalThis.parse(link, html)` в том же контексте. Бандл включает LinkeDOM и полифил `URL`.

## API

```ts
parse(link: string, html: string): Partial<Parsed>
```

`parse` работает синхронно. Передавай полный HTTP(S)-URL страницы, чтобы парсер мог разрешить относительные ссылки. Парсер заполняет поля по данным из Schema.org JSON-LD (`Product`, `ProductGroup`, `@graph`), затем из Microdata и RDFa, затем из Open Graph. Для страниц `amazon.com` используется отдельный парсер.

- `name`, `description`, `brand`, `size`, `imageSrc` — данные товара.
- `price` — объект с числовым `price`, исходным `priceRaw` и доступными `currency` и `isAvailable`.
- `link`, `host`, `pageTitle`, `faviconSrc` — данные страницы.
- `_meta` — диагностика парсинга.

Если данных для поля нет, оно может отсутствовать или иметь значение `undefined`.

## Проверки

```sh
npm test
npm run test:jsc
```

`npm test` запускает Vitest. `npm run test:jsc` проверяет собранный бандл в системном JavaScriptCore на macOS. Перед этой проверкой запусти `npm run build:jscore` или общую сборку.
