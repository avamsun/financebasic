import fs from "node:fs/promises";
import path from "node:path";
import ts from "typescript";

const rootDir = process.cwd();
const srcDir = path.join(rootDir, "src");
const distDir = path.join(rootDir, "dist");
const distSrcDir = path.join(distDir, "src");
const distVendorDir = path.join(distSrcDir, "vendor");
const viteDepsDir = path.join(rootDir, "node_modules", ".vite", "deps");
const viteMetadataPath = path.join(viteDepsDir, "_metadata.json");
const clsxSourcePath = path.join(rootDir, "node_modules", "clsx", "dist", "clsx.mjs");

const packageImports = new Map([
  ["react", "react.js"],
  ["react/jsx-runtime", "react_jsx-runtime.js"],
  ["react-dom/client", "react-dom_client.js"],
  ["react-router-dom", "react-router-dom.js"],
  ["framer-motion", "framer-motion.js"],
  ["lucide-react", "lucide-react.js"],
  ["recharts", "recharts.js"],
  ["clsx", "clsx.js"],
]);

const assetPattern = /\.(png|jpe?g|gif|webp|svg)$/i;

function shouldSkip(filePath) {
  const normalized = filePath.split(path.sep).join("/");
  return (
    normalized.includes("/src/test/") ||
    normalized.endsWith(".test.ts") ||
    normalized.endsWith(".test.tsx")
  );
}

function isRelative(specifier) {
  return specifier.startsWith(".");
}

function rewriteAliasSpecifier(specifier, sourcePath) {
  if (!specifier.startsWith("@/")) {
    return null;
  }

  const absoluteTarget = path.join(srcDir, specifier.slice(2));
  const relativePath = path.relative(path.dirname(sourcePath), absoluteTarget);
  const browserRelative = relativePath.startsWith(".")
    ? relativePath
    : `./${relativePath}`;

  if (browserRelative.endsWith(".js") || browserRelative.endsWith(".css")) {
    return browserRelative;
  }

  if (browserRelative.endsWith(".ts") || browserRelative.endsWith(".tsx")) {
    return browserRelative.replace(/\.(ts|tsx)$/i, ".js");
  }

  if (assetPattern.test(browserRelative)) {
    return browserRelative;
  }

  return `${browserRelative}.js`;
}

function rewriteSpecifier(specifier, sourcePath) {
  if (packageImports.has(specifier)) {
    const vendorTarget = path.join(srcDir, "vendor", packageImports.get(specifier));
    const relativePath = path.relative(path.dirname(sourcePath), vendorTarget);
    return relativePath.startsWith(".") ? relativePath : `./${relativePath}`;
  }

  const aliasedSpecifier = rewriteAliasSpecifier(specifier, sourcePath);
  if (aliasedSpecifier) {
    return aliasedSpecifier;
  }

  if (!isRelative(specifier)) {
    return specifier;
  }

  if (specifier.endsWith(".js") || specifier.endsWith(".css") || assetPattern.test(specifier)) {
    return specifier;
  }

  if (specifier.endsWith(".ts") || specifier.endsWith(".tsx")) {
    return specifier.replace(/\.(ts|tsx)$/i, ".js");
  }

  return `${specifier}.js`;
}

function toBrowserAssetPath(sourcePath, specifier) {
  const resolvedPath = path.resolve(path.dirname(sourcePath), specifier);
  const relativeToSrc = path.relative(srcDir, resolvedPath).split(path.sep).join("/");
  return `./src/${relativeToSrc}`;
}

function rewriteJs(code, sourcePath) {
  let nextCode = code.replace(
    /import\s+([A-Za-z_$][\w$]*)\s+from\s+["']([^"']+\.(?:png|jpe?g|gif|webp|svg))["'];?/g,
    (_, identifier, specifier) =>
      `const ${identifier} = ${JSON.stringify(toBrowserAssetPath(sourcePath, specifier))};`,
  );

  nextCode = nextCode.replace(/^\s*import\s+["'][^"']+\.css["'];?\s*$/gm, "");

  nextCode = nextCode.replace(/from\s+["']([^"']+)["']/g, (_, specifier) => {
    return `from "${rewriteSpecifier(specifier, sourcePath)}"`;
  });

  nextCode = nextCode.replace(/import\((["'])([^"']+)\1\)/g, (_, quote, specifier) => {
    return `import(${quote}${rewriteSpecifier(specifier, sourcePath)}${quote})`;
  });

  return nextCode;
}

async function ensureDir(dirPath) {
  await fs.mkdir(dirPath, { recursive: true });
}

async function copyViteVendorFiles() {
  const metadata = JSON.parse(await fs.readFile(viteMetadataPath, "utf8"));
  const vendorFiles = new Set(
    [
      ...Object.values(metadata.optimized).map((entry) => entry.file),
      ...Object.values(metadata.chunks).map((entry) => entry.file),
    ].filter(Boolean),
  );

  await ensureDir(distVendorDir);

  for (const fileName of vendorFiles) {
    await fs.copyFile(path.join(viteDepsDir, fileName), path.join(distVendorDir, fileName));
  }

  await fs.copyFile(clsxSourcePath, path.join(distVendorDir, "clsx.js"));
}

async function copyStaticFile(sourcePath) {
  const relativePath = path.relative(srcDir, sourcePath);
  const destinationPath = path.join(distSrcDir, relativePath);
  await ensureDir(path.dirname(destinationPath));
  await fs.copyFile(sourcePath, destinationPath);
}

async function compileSourceFile(sourcePath) {
  const relativePath = path.relative(srcDir, sourcePath);
  const destinationPath = path.join(
    distSrcDir,
    relativePath.replace(/\.(ts|tsx)$/i, ".js"),
  );
  const source = await fs.readFile(sourcePath, "utf8");
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.ReactJSX,
    },
    fileName: sourcePath,
  }).outputText;

  await ensureDir(path.dirname(destinationPath));
  await fs.writeFile(destinationPath, rewriteJs(transpiled, sourcePath), "utf8");
}

async function walk(dirPath) {
  const entries = await fs.readdir(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    const entryPath = path.join(dirPath, entry.name);

    if (shouldSkip(entryPath)) {
      continue;
    }

    if (entry.isDirectory()) {
      await walk(entryPath);
      continue;
    }

    if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
      await compileSourceFile(entryPath);
      continue;
    }

    if (entry.name.endsWith(".css") || assetPattern.test(entry.name)) {
      await copyStaticFile(entryPath);
    }
  }
}

async function writeIndexHtml() {
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta
      name="description"
      content="Finance Basics teaches personal finance through guided topics, arcade-style games, and real-world walkthroughs."
    />
    <title>Finance Basics</title>
    <link rel="stylesheet" href="./src/styles.css" />
  </head>
  <body>
    <div id="root"></div>
    <script>
      if (!window.location.hash) {
        window.location.replace(window.location.href + "#/");
      }
    </script>
    <script type="module" src="./src/main.js"></script>
  </body>
</html>
`;

  await fs.writeFile(path.join(distDir, "index.html"), html, "utf8");
}

await fs.rm(distDir, { recursive: true, force: true });
await ensureDir(distSrcDir);
await copyViteVendorFiles();
await walk(srcDir);
await writeIndexHtml();

console.log("preview build generated");
