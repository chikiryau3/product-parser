import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from '../src/entry.jscore';

const link = 'https://example.com/catalog/phones/iphone';

describe('parse(link, html)', () => {
  it('извлекает данные JSON-LD и дополняет их из Open Graph', () => {
    const html = readFileSync(new URL('./sample.html', import.meta.url), 'utf8');

    expect(parse(link, html)).toMatchObject({
      link,
      host: 'example.com',
      pageTitle: 'Тестовый продукт — Product Parser',
      name: 'iPhone 15 Pro Max 256GB Natural Titanium',
      brand: 'Apple',
      description: 'Смартфон Apple с титановым корпусом',
      imageSrc: 'https://example.com/iphone15-front.jpg',
      price: { price: 1199, priceRaw: '1199.00', currency: 'USD', isAvailable: true },
      _meta: { parsedBySchema: true },
    });
  });

  it.each(['http', 'https'])('читает цену и наличие из Microdata с типом %s Offer', (protocol) => {
    const html = `
      <div itemscope itemtype="https://schema.org/Product">
        <span itemprop="name">Кружка</span>
        <div itemprop="offers" itemscope itemtype="${protocol}://schema.org/Offer">
          <meta itemprop="price" content="6.95">
          <meta itemprop="priceCurrency" content="EUR">
          <meta itemprop="availability" content="https://schema.org/OutOfStock">
        </div>
      </div>
    `;

    expect(parse(link, html)).toMatchObject({
      name: 'Кружка',
      price: { price: 6.95, priceRaw: '6.95', currency: 'EUR', isAvailable: false },
      _meta: { parsedBySchema: false },
    });
  });

  it('читает Open Graph после ошибки JSON-LD и разрешает ссылки относительно страницы', () => {
    const html = `
      <script type="application/ld+json">{</script>
      <meta property="og:title" content="Телефон">
      <meta property="og:image" content="../images/phone.jpg">
      <meta property="product:price:amount" content="12,50">
      <meta property="product:price:currency" content="EUR">
      <link rel="icon" href="/icon.ico">
    `;

    expect(parse(link, html)).toMatchObject({
      name: 'Телефон',
      imageSrc: 'https://example.com/catalog/images/phone.jpg',
      faviconSrc: 'https://example.com/icon.ico',
      price: { price: 12.5, priceRaw: '12,50', currency: 'EUR' },
      _meta: { parsedBySchema: false, schemaParserError: expect.any(String) },
    });
  });

  it('берёт протокол страницы для ссылки без схемы и стандартного favicon', () => {
    const html = '<meta property="og:image" content="//cdn.example.com/phone.jpg">';

    expect(parse('http://example.com:8080/catalog/phone', html)).toMatchObject({
      imageSrc: 'http://cdn.example.com/phone.jpg',
      faviconSrc: 'http://example.com:8080/favicon.ico',
    });
  });

  it('возвращает данные страницы при пустом HTML', () => {
    const result = parse(link, '');

    expect(result).toMatchObject({
      link,
      host: 'example.com',
      faviconSrc: 'https://example.com/favicon.ico',
      _meta: { parsedBySchema: false },
    });
    expect(result.name).toBeUndefined();
    expect(result.price).toBeUndefined();
    expect(result.imageSrc).toBeUndefined();
  });
});
