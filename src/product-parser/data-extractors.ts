import { type ProductJson as Product } from './compiled-types/product';
import { type Price, type ParsedProduct } from './product-parser';

export function isValidImageUrl(url?: string): boolean {
  // Regular expression to validate the URL
  const regex = /^https:\/\/([^\s]*)(\/[^\s]*)/i;
  return regex.test(url ?? '');
}

export function extractImageSrc(
  imageRawData: Product['image']
): string | undefined {
  let imageData = imageRawData;
  try {
    // @ts-expect-error handle '[images, ...]' case
    imageData = JSON.parse(imageData);
  } catch (e) {
    if (!(e instanceof SyntaxError)) {
      console.log(e);
    }
  }
  let contentUrl: string = '';
  if (typeof imageData === 'string') {
    contentUrl = imageData;
  }

  if (Array.isArray(imageData)) {
    return extractImageSrc(imageData[0]);
  }

  if (typeof imageData === 'object') {
    contentUrl =
      extractImageSrc(imageData.contentURL ?? imageData.contentUrl ?? '') ?? '';
  }

  if (contentUrl) {
    // remove escape characters
    contentUrl = contentUrl.replace(/\\/g, '');
  }

  // add https if url is protocol-agnostic
  if (contentUrl.startsWith('//')) {
    contentUrl = `https:${contentUrl}`;
  }

  if (isValidImageUrl(contentUrl)) {
    return contentUrl;
  }
  return undefined;
}

export function priceToNumber(price: string | number): number {
  if (typeof price === 'number') return price;
  return Number(price.replace(/[^0-9.,-]+/g, ''));
}

export function extractPriceData(offers: Product['offers']): Price | undefined {
  if (!offers) {
    return;
  }

  if (Array.isArray(offers)) {
    return extractPriceData(offers[0]);
  }

  if (
    (offers['@type'] === 'Offer' || offers['@type'] === 'offer') &&
    offers.price !== undefined
  ) {
    return {
      price: priceToNumber(offers.price),
      priceRaw: offers.price,
      currency: offers.priceCurrency,
      isAvailable:
        offers.availability?.includes('InStock') ||
        offers.availability?.includes('OnlineOnly'),
    };
  }

  if (offers['@type'] === 'AggregateOffer' && offers.highPrice !== undefined) {
    return {
      price: priceToNumber(offers.highPrice),
      priceRaw: offers.highPrice,
      currency: offers.priceCurrency,
      isAvailable:
        offers.availability?.includes('InStock') ||
        offers.availability?.includes('OnlineOnly'),
    };
  }

  if (offers.PriceSpecification !== undefined) {
    return {
      price: priceToNumber(offers.PriceSpecification.price),
      priceRaw: offers.PriceSpecification.price,
      currency: offers.PriceSpecification.priceCurrency,
      isAvailable:
        offers.availability?.includes('InStock') ||
        offers.availability?.includes('OnlineOnly'),
    };
  }
  return undefined;
}

export function extracatBrandData(brand: Product['brand']): string | undefined {
  if (typeof brand === 'string') {
    return brand !== 'undefined' ? brand : undefined;
  }

  if (typeof brand === 'object') {
    return brand.name !== 'undefined' ? brand.name : undefined;
  }

  return;
}

export function extracatSizeData(size: Product['size']): string | undefined {
  if (typeof size === 'string') {
    return size;
  }

  if (Array.isArray(size)) {
    if (size.every((s) => typeof s === 'string')) {
      return `${size[0]} - ${size[size.length - 1]}`;
    } else {
      return extracatSizeData(size[0]);
    }
  }

  if (typeof size === 'object') {
    return size.name;
  }

  return;
}

export function postporcessProductData(product: Product): ParsedProduct {
  const price = extractPriceData(product.offers);
  const brand = extracatBrandData(product.brand);
  const imageSrc = extractImageSrc(product.image);
  const sizeName = extracatSizeData(product.size);

  const parsedProduct: ParsedProduct = {
    imageSrc,
    brand,
    name: product.name,
    description: product.description,
    price: price,
    size: sizeName,
  };

  return parsedProduct;
}
