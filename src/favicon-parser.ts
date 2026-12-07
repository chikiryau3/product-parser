import { type Parser } from './parser';

type Favicon = string | null | undefined;

export class FaviconParser implements Parser<Document, Favicon> {
  public static readonly kName = 'favicon-parser';

  public static createComponent(): FaviconParser {
    return new FaviconParser();
  }

  public parse(html: Document): Favicon {
    const favicons = html.querySelectorAll(
      'link[rel="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]'
    );
    const faviconEl = Array.from(favicons).sort((el1, el2) => {
      const el1Szie = Number(el1.getAttribute('sizes')?.split('x')?.[0]);
      const el2Szie = Number(el2.getAttribute('sizes')?.split('x')?.[0]);

      return (Number.isNaN(el1Szie) ? 0 : el1Szie) - (Number.isNaN(el2Szie) ? 0 : el2Szie);
    })[0];

    return faviconEl?.getAttribute('href');
  }
}
