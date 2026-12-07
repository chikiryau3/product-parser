import { type Parser } from './parser';
import { type Price } from './product-parser/product-parser';

export interface OgData {
  imageSrc?: string;
  brand?: string;
  name?: string;
  price?: Price;
  description?: string;
}

export class OpengraphParser implements Parser<Document, OgData> {
  public static readonly kName = 'og-parser';

  public static createComponent(): OpengraphParser {
    return new OpengraphParser();
  }

  public parse(html: Document): OgData {
    const getMeta = (property: string) => {
      const by_property = html.querySelector(`meta[property="${property}"]`);
      const by_name = html.querySelector(`meta[name="${property}"]`);
      return by_property?.getAttribute('content') ?? by_name?.getAttribute('content') ?? undefined;
    };

    const priceAmountRaw = getMeta('og:price:amount') ?? getMeta('product:price:amount');
    const priceCurrency = getMeta('product:price:currency') ?? getMeta('product:price:currency');

    const price =
      priceAmountRaw && priceCurrency
        ? {
            priceRaw: priceAmountRaw,
            price: Number(priceAmountRaw.replace(',', '.') ?? 0),
            currency: priceCurrency,
          }
        : undefined;

    return {
      name: getMeta('og:title'),
      imageSrc:
        getMeta('og:image:secure_url') ??
        getMeta('og:image:url') ??
        getMeta('og:image') ??
        getMeta('image'),
      description: getMeta('og:description'),
      price,
      brand: getMeta('og:brand'),
    };
  }
}
