const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const HtmlInlineScriptPlugin = require("html-inline-script-webpack-plugin");

module.exports = {
  mode: "production",
  entry: "./src/entry.browser.ts",
  output: {
    path: path.resolve(__dirname, "dist/browser-html"),
    filename: "parser.browser.js", // будет заинлайнен в html
  },
  resolve: {
    extensions: [".ts", ".js", ".json"],
    fallback: {
      fs: false,
      path: false,
      stream: false,
      http: false,
      https: false,
    }
  },
  module: {
    rules: [
      {
        test: /\.ts$/,
        use: "ts-loader",
        exclude: [/node_modules/, /scripts/, /compiled-validators/]
      }
    ]
  },
  plugins: [
    new HtmlWebpackPlugin({
      filename: "parser.browser.inline.html",
      templateContent: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <title>parser</title>
        </head>
        <body></body>
        </html>
      `
    }),
    new HtmlInlineScriptPlugin()
  ]
};
