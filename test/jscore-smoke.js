function expectEqual(actual, expected, field) {
  if (actual !== expected) {
    throw new Error(`${field}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

const link = 'https://shop.example/catalog/items/cup';
const html = `
  <link rel="icon" href="../icons/shop.ico">
  <div itemscope itemtype="https://schema.org/Product">
    <span itemprop="name">Cup</span>
    <img itemprop="image" src="/images/cup.jpg">
    <div itemprop="offers" itemscope itemtype="http://schema.org/Offer">
      <meta itemprop="price" content="6.95">
      <meta itemprop="priceCurrency" content="EUR">
      <meta itemprop="availability" content="https://schema.org/InStock">
    </div>
  </div>
`;

expectEqual(typeof globalThis.parse, 'function', 'global parse');
expectEqual(globalThis.parse, ParserLib.parse, 'bundle export');

const result = globalThis.parse(link, html);

expectEqual(result.link, link, 'link');
expectEqual(result.name, 'Cup', 'name');
expectEqual(result.imageSrc, 'https://shop.example/images/cup.jpg', 'imageSrc');
expectEqual(result.faviconSrc, 'https://shop.example/catalog/icons/shop.ico', 'faviconSrc');
expectEqual(result.price?.price, 6.95, 'price');
expectEqual(result.price?.currency, 'EUR', 'currency');
expectEqual(result.price?.isAvailable, true, 'isAvailable');

print('JavaScriptCore smoke test passed');
