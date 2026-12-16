import proxy from './proxy.conf.json' with { type: 'json' };

// Serve only Angular's compiled browser output. The gateway stays on loopback.
export default {
  publicDir: false,
  build: { outDir: 'dist/dance-academy-admin/browser' },
  preview: {
    host: 'localhost',
    port: 4202,
    strictPort: true,
    proxy: { '/api/': proxy['/api/**'] },
  },
};
