const path = require("path");
const { ProvidePlugin } = require("webpack");
const BundleAnalyzerPlugin = require('webpack-bundle-analyzer').BundleAnalyzerPlugin;

module.exports = {
  mode: "production",
  optimization: {
    usedExports: true,
    minimize: true,
  },
  entry: "./src/entry.jscore.ts",
  output: {
    path: path.resolve(__dirname, "dist/jscore"),
    filename: "parser.bundle.js",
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
    new ProvidePlugin({ URL: "core-js-pure/web/url" }),
    new BundleAnalyzerPlugin({
      analyzerMode: 'static',
      openAnalyzer: false,
      reportFilename: 'bundle-report-jscore.html',
    }),
  ],
};
