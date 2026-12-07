import { HtmlParser } from "./parser";

export const parse = (link: string, html: string) => {
  const parser = HtmlParser.createComponent();
  const domParser = new DOMParser();

  return parser.parse({ link, html: domParser.parseFromString(html, "text/html") });
};


if (typeof globalThis !== "undefined") {
  (globalThis as any).parse = parse;
}