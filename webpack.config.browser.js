const path = require("path");
const BundleAnalyzerPlugin = require('webpack-bundle-analyzer').BundleAnalyzerPlugin;

module.exports = {
  mode: "production",
  optimization: {
    usedExports: true,
    minimize: true,
  },
  entry: "./src/entry.browser.ts",
  output: {
    path: path.resolve(__dirname, "dist/browser"),
    filename: "parser.browser.js",
    library: "ParserLib",
    libraryTarget: "umd",
    globalObject: "this"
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
      },
      {
        test: /\.json$/,
        type: "json"
      }
    ]
  },
  plugins: [
    new BundleAnalyzerPlugin({
      analyzerMode: 'static',
      openAnalyzer: false,
      reportFilename: 'bundle-report-browser.html',
    }),
  ],
};
