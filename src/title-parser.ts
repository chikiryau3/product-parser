import { type Parser } from './parser';

type Title = string | null | undefined;

export class TitleParser implements Parser<Document, Title> {
  public static readonly kName = 'title-parser';

  public static createComponent(): TitleParser {
    return new TitleParser();
  }

  public parse(html: Document): Title {
    return html.querySelector('title')?.textContent;
  }
}
