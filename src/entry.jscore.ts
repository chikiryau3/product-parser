import { parseHTML } from "linkedom";
import { HtmlParser } from "./parser";

export const parse = (link: string, html: string) => {
  const parser = HtmlParser.createComponent();

  return parser.parse({ link, html: parseHTML(html).document });
};


if (typeof globalThis !== "undefined") {
  (globalThis as any).parse = parse;
}