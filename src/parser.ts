import { ProductParser, type Price } from './product-parser/product-parser';
import { FaviconParser } from './favicon-parser';
import { TitleParser } from './title-parser';
import { OpengraphParser } from './opengraph-parser';
import { mergeObjects, resolveStaticUrl } from './utils';
import { MicrodataRdfParser } from './product-parser/microdata-parser';
import { AmazonParser } from './amazon-parser';
import { parseHTML } from 'linkedom';

export { ProductParser, FaviconParser, TitleParser, OpengraphParser };

const NOT_PARSED = 'not parsed';

export interface Parsed {
  imageSrc: string;
  brand: string;
  name: string;
  host: string;
  faviconSrc: string;
  price: Price;
  pageTitle: string;
  size: string;
  description: string;
  link: string;
  _meta: {
    [k: string]: any;
  };
}

export interface ParserInput {
  link: string;
  html: Document;
}

function extractDomain(url: string): string {
  const match = url.match(/^https?:\/\/([^/?#]+)(?:[/?#]|$)/i);
  if (match) {
    return match[1];
  } else {
    return NOT_PARSED;
  }
}

export abstract class Parser<InType, OutType> {
  public abstract parse(input: InType): OutType;
}

export class HtmlParser implements Parser<ParserInput, Partial<Parsed>> {
  public static readonly kName = 'html-parser';

  constructor(
    private productParser: ProductParser,
    private faviconParser: FaviconParser,
    private titleParser: TitleParser,
    private opengraphParser: OpengraphParser,
    private microdataRdfParser: MicrodataRdfParser,
    private amazonParser: AmazonParser
  ) {}

  public static createComponent(): HtmlParser {
    const productParser = ProductParser.createComponent();
    const faviconParser = FaviconParser.createComponent();
    const titleParser = TitleParser.createComponent();
    const opengraphParser = OpengraphParser.createComponent();
    const microdataRdfParser = MicrodataRdfParser.createComponent();
    const amazonParser = AmazonParser.createComponent();

    return new HtmlParser(
      productParser,
      faviconParser,
      titleParser,
      opengraphParser,
      microdataRdfParser,
      amazonParser
    );
  }

  public parse({ link, html }: ParserInput): Partial<Parsed> {
    const meta: Parsed['_meta'] = {};
    const parsed: Partial<Parsed> = {};

    parsed.host = extractDomain(link);

    const faviconSrc = this.faviconParser.parse(html) || '/favicon.ico';
    parsed.faviconSrc = resolveStaticUrl(faviconSrc, link);

    const pageTitle = this.titleParser.parse(html);
    if (pageTitle) {
      parsed.pageTitle = pageTitle;
    }

    if (parsed.host.includes('amazon.com')) {
      const amazonData = this.amazonParser.parse(html);
      return {
        ...parsed,
        ...amazonData,
        link,
        _meta: {
          msg: 'Parsed by amazon parser',
        },
      };
    }

    let product;
    try {
      product = this.productParser.parse(html);
      meta.parsedBySchema = true;
      meta.schemaParserRawOutput = product;
    } catch (e) {
      meta.parsedBySchema = false;
      meta.schemaParserError = (e as Error).toString();
    }

    const ogData = this.opengraphParser.parse(html);
    meta.ogDataRawOutput = ogData;

    const microdataRdfData = this.microdataRdfParser.parse(html);
    meta.microdataRdfDataRaw = microdataRdfData;

    const mergedProductData = mergeObjects(product || {}, microdataRdfData, ogData);

    if (mergedProductData.imageSrc) {
      parsed.imageSrc = resolveStaticUrl(mergedProductData.imageSrc, link);
    }

    return {
      ...mergedProductData,
      ...parsed,
      link,
      _meta: meta,
    };
  }
}
