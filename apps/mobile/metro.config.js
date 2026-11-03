const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");
const config = getDefaultConfig(__dirname);
config.watchFolders = [path.resolve(__dirname, "../..")];
config.resolver.nodeModulesPaths = [
  path.resolve(__dirname, "node_modules"),
  path.resolve(__dirname, "../../node_modules"),
];

// SDK 58 encodes the directory inside unstable_path twice for native asset URLs.
// Normalize only local asset requests; preserve supplied filenames and Metro's asset handling.
const upstreamMiddleware = config.server.enhanceMiddleware;
config.server.enhanceMiddleware = (middleware, server) => {
  const next = upstreamMiddleware
    ? upstreamMiddleware(middleware, server)
    : middleware;
  return (req, res, done) => {
    // Only origin-form local requests belong to this workaround. Never rewrite
    // an absolute/protocol-relative remote URL into a local asset request.
    if (!req.url?.startsWith("/assets/?")) return next(req, res, done);
    try {
      const url = new URL(req.url, "http://localhost");
      const raw = url.searchParams.get("unstable_path");
      if (url.pathname === "/assets/" && raw?.startsWith(".%2Fassets%2F")) {
        const decoded = decodeURIComponent(raw);
        if (
          decoded.startsWith("./assets/") &&
          !decoded.split("/").includes("..") &&
          !decoded.includes("\\") &&
          !Array.from(decoded).some(
            (c) => c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127,
          ) &&
          !/%(?:2e|2f|5c|25)/i.test(decoded)
        ) {
          url.searchParams.set("unstable_path", decoded);
          req.url = url.pathname + url.search;
        }
      }
    } catch {
      /* Malformed requests remain Metro's responsibility. */
    }
    return next(req, res, done);
  };
};
module.exports = config;
