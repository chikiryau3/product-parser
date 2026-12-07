import { type Parser, type Parsed } from './parser';
import { type Price } from './product-parser/product-parser';

export interface AmazonData {
  imageSrc: string;
  brand: string;
  name: string;
  host: string;
  price: Price;
}

export class AmazonParser implements Parser<Document, Partial<AmazonData>> {
  public static readonly kName = 'amazon-parser';

  public static createComponent(): AmazonParser {
    return new AmazonParser();
  }

  public parse(html: Document): Partial<AmazonData> {
    const productData = {} as AmazonData;

    const productInfo = html.querySelector('#ppd'); // needs to check
    if (!productInfo) {
      return productData;
    }

    const shareIcon = productInfo?.querySelector('[data-action="ssf-share-icon"]');
    const data = shareIcon?.getAttribute('data-ssf-share-icon');
    if (data) {
      const parsed = JSON.parse(data);

      productData.imageSrc = parsed.image;
      productData.name = parsed.title;
    }

    const priceBlock = productInfo.querySelector('[data-csa-c-content-id="corePrice"]');
    const availability = productInfo.querySelector('#availability');
    if (priceBlock) {
      const priceWhole = priceBlock.querySelector('.a-price-whole')?.textContent?.replace('.', '');
      const decimal = priceBlock.querySelector('.a-price-decimal')?.textContent ?? '.';
      const fraction = priceBlock.querySelector('.a-price-fraction')?.textContent;

      productData.price = {
        price: Number(priceWhole + decimal + fraction),
        priceRaw: priceBlock.querySelector('.a-offscreen')?.textContent,
        currency: priceBlock.querySelector('.a-price-symbol')?.textContent ?? undefined,
        isAvailable: availability?.textContent?.trim() === 'In Stock' || undefined,
      };
    }

    const productOverview = productInfo.querySelector('[data-feature-name="productOverview"]');

    if (productOverview) {
      const brand = productOverview
        .querySelector('.po-brand')
        ?.textContent?.replace('Brand', '')
        ?.trim();

      if (brand) {
        productData.brand = brand;
      }
    }

    return productData;
  }
}
