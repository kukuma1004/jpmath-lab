import { defineConfig, type Plugin } from 'vite';
// 시험판: 파일 하나짜리 페이지. 실제 판은 vite.config.ts로 만든다.
const trial = (): Plugin => ({ name: 'trial', enforce: 'pre',
  transform(code, id) { if (!id.endsWith('/src/main.ts')) return; const line = "new Worker(new URL('./ai/Worker.ts', import.meta.url), { type: 'module' })"; if (!code.includes(line)) throw new Error('worker line moved'); return "import InlineAI from './ai/Worker.ts?worker&inline';\n" + code.replace(line, 'new InlineAI()'); } });
const oneFile = (): Plugin => ({ name: 'one-file', enforce: 'post',
  generateBundle(_o, bundle) { const html = bundle['index.html']; if (html?.type !== 'asset') return; let page = String(html.source);
    for (const [name, part] of Object.entries(bundle)) { if (part.type === 'asset' && name.endsWith('.css')) { page = page.replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${part.source}</style>`); delete bundle[name]; }
      if (part.type === 'chunk') { page = page.replace(/<script type="module"[^>]*><\/script>/, ''); const js = part.code.replaceAll('</script', '<\\/script'); page = page.replace('</body>', () => `<script type="module">${js}</script></body>`); delete bundle[name]; } }
    page = page.replace('</title>', () => '</title>\n<meta name="claude:search" content="매쓰랩 3D 당구 게임 시험판. 어두운 당구 클럽의 파란 당구대에서 4구, 3쿠션, 8볼을 친다. 큐를 당겼다 놓아 치고, 상대를 이겨 수지를 올리고, 한 번에 맞히는 도전 문제를 풀고, 한 화면에서 둘이 겨룬다. 3D billiards, carom, pool.">').replace('href="../"', 'href="https://kukuma1004.github.io/jpmath-lab/games/" target="_blank" rel="noopener"');
    html.source = page; } });
export default defineConfig({ base: './', plugins: [trial(), oneFile()], build: { outDir: 'dist-trial', modulePreload: false, assetsInlineLimit: 1e8, cssCodeSplit: false, rollupOptions: { output: { inlineDynamicImports: true } } } });
