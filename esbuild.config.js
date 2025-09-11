const esbuild = require('esbuild');
const { sassPlugin } = require('esbuild-sass-plugin');

const buildConfig = {
  entryPoints: ['app/javascript/application.tsx'],
  bundle: true,
  sourcemap: true,
  format: 'esm',
  outdir: 'app/assets/builds',
  publicPath: '/assets',
  plugins: [sassPlugin()],
  loader: {
    '.js': 'jsx',
    '.ts': 'ts',
    '.tsx': 'tsx',
    '.scss': 'css'
  }
};

// Check if watch mode is requested
const isWatchMode = process.argv.includes('--watch') || process.argv.includes('--watch=forever');

if (isWatchMode) {
  console.log('Starting esbuild in watch mode...');
  esbuild.context(buildConfig).then(async (context) => {
    await context.watch();
    console.log('Watching for changes...');
  }).catch((error) => {
    console.error('Error in watch mode:', error);
    process.exit(1);
  });
} else {
  console.log('Building once...');
  esbuild.build(buildConfig).catch((error) => {
    console.error('Build error:', error);
    process.exit(1);
  });
}
