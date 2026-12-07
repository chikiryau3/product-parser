import { type Parser } from '../parser';
import { type Price, type ParsedProduct } from './product-parser';
import { type ProductJson as Product } from './compiled-types/product';
import { extractPriceData } from './data-extractors';

export class MicrodataRdfParser implements Parser<Document, ParsedProduct> {
  public static readonly kName = 'microdata-parser';
  private productSelectors: string;
  private offerSelectors: string;
  private dataSelectors: Record<keyof ParsedProduct, string>;
  private priceSelectors: Record<'price' | 'priceCurrency' | 'availability', string>;

  constructor() {
    this.productSelectors = [
      '[itemscope][itemtype="http://schema.org/Product"]', // https://schema.org/Product microdata
      '[itemscope][itemtype="https://schema.org/Product"]', // https://schema.org/Product microdata
      '[vocab="https://schema.org/"][typeof="Product"]', // https://schema.org/Product RDFa
    ].join(', ');
    this.dataSelectors = {
      name: ['[itemprop="name"]', '[property="name"]'].join(', '),
      description: ['[itemprop="description"]', '[property="description"]'].join(', '),
      imageSrc: ['[itemprop="image"]', '[property="image"]'].join(', '),
      brand: ['[itemprop="brand"]', '[property="brand"]'].join(', '),
      price: '',
      size: ['[itemprop="size"]', '[property="size"]'].join(', '),
    };

    this.offerSelectors = [
      '[itemscope][itemtype="http://schema.org/Offer"]',
      '[itemscope][itemtype="https://schema.org/Offer"]',
      '[itemscope][itemtype="http://schema.org/PriceSpecification"]',
      '[itemscope][itemtype="https://schema.org/PriceSpecification"]',
      '[itemscope][itemtype="http://schema.org/AggregateOffer"]',
      '[itemscope][itemtype="https://schema.org/AggregateOffer"]',
      '[property="offers"][typeof="Offer"]',
      '[typeof="PriceSpecification"]',
      '[property="offers"][typeof="AggregateOffer"]',
    ].join(', ');
    this.priceSelectors = {
      price: [
        '[itemprop="price"]',
        '[itemprop="highPrice"]',
        '[property="price"]',
        '[property="highPrice"]',
      ].join(', '),
      priceCurrency: ['[itemprop="priceCurrency"]', '[property="priceCurrency"]'].join(', '),
      availability: ['[itemprop="availability"]', '[property="availability"]'].join(', '),
    };
  }

  public static createComponent(): MicrodataRdfParser {
    return new MicrodataRdfParser();
  }

  public parse(html: Document): ParsedProduct {
    const producs = this.getProducts(html);
    // sort by keys length in descending order to determine "most parsed" product
    const mostParsed = producs.sort((v1, v2) => Object.keys(v2).length - Object.keys(v1).length)[0];

    return mostParsed;
  }

  private getProducts(html: Document): ParsedProduct[] {
    const products = Array.from(html.querySelectorAll(this.productSelectors));

    return products.map((el) => {
      return {
        name: getValue(el, this.dataSelectors.name),
        description: getValue(el, this.dataSelectors.description),
        imageSrc: this.getImage(el),
        brand: this.getBrand(el),
        price: this.getPrice(el),
      };
    });
  }

  getPrice(productElement: Element): Price | undefined {
    const offerElement = productElement.querySelector(this.offerSelectors);

    const offers: Product['offers'] = {
      '@type': 'Offer',
      price: getValue(offerElement, this.priceSelectors.price),
      priceCurrency: getValue(offerElement, this.priceSelectors.priceCurrency),
      availability: getValue(offerElement, this.priceSelectors.availability),
    };

    return extractPriceData(offers);
  }

  getImage(productElement: Element): string | undefined {
    const element = productElement.querySelector(this.dataSelectors.imageSrc);
    if (!element) {
      return undefined;
    }
    const content = element.getAttribute('content');
    if (content) {
      return content;
    }
    const src = element.getAttribute('src');
    if (src) {
      return src;
    }
    const text = element.textContent?.trim();
    return text ?? undefined;
  }

  getBrand(productElement: Element): string | undefined {
    const element = productElement.querySelector(this.dataSelectors.brand);
    if (!element) {
      return undefined;
    }
    const content = element.getAttribute('content');
    if (content) {
      return content;
    }
    const text = element.textContent?.trim();
    if (text) {
      return text;
    }
    const subName = element.querySelector('[itemprop="name"]');
    return subName?.getAttribute('content') ?? subName?.textContent ?? undefined;
  }
}

function getValue(el: Element | null, selector: string): string | undefined {
  const element = el?.querySelector(selector);
  return element?.getAttribute('content') || element?.textContent || undefined;
}
