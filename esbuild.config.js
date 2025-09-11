const esbuild = require('esbuild');
const { sassPlugin } = require('esbuild-sass-plugin');

const buildConfig = {
  entryPoints: ['app/javascript/application.js'],
  bundle: true,
  sourcemap: true,
  format: 'esm',
  outdir: 'app/assets/builds',
  publicPath: '/assets',
  plugins: [sassPlugin()],
  loader: {
    '.js': 'jsx',
    '.scss': 'css'
  }
};

esbuild.build(buildConfig).catch(() => process.exit(1));
