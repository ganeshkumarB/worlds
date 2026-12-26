"""All five sites on this computer, linked to each other, to try the way between them: python3 tools/preview_all.py
Then open http://localhost:8871/ . Each site is a port of its own (as each is an address of its own online); the live addresses in their pages are swapped for these.
"""
import http.server, pathlib, threading, sys, functools
G = pathlib.Path(__file__).resolve().parents[2]; TAG = '-journey' if G.joinpath('worlds-journey').exists() and '--live' not in sys.argv else ''
S = [(8871, 'https://ganeshuxcraft.in/', G / f'portfolio-motion{TAG or "-studio-clay"}/_site'), (8872, 'https://gallery.ganeshuxcraft.in/', G / f'Component-gallery{TAG}/docs'),
     (8873, 'https://ganeshkumarb.github.io/mascot-gallery/', G / f'mascot-gallery{TAG}/docs'), (8874, 'https://prompts.ganeshuxcraft.in/', G / f'prompt-gallery{TAG}/_site')]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self): self.send_header('Cache-Control', 'no-cache'); super().end_headers()
    def do_GET(self):
        path = self.path.split('?')[0]
        if self.server.server_port == 8871 and path.startswith('/mascots/'):
            b = (b'<!doctype html><html style="background:linear-gradient(#ffc6ae,#fff2df) fixed"><script>location.replace("http://localhost:8873/"+location.search+location.hash)</script>'); return self.out(b, 'text/html')
        f = pathlib.Path(self.translate_path(path))
        if f.is_dir():
            if not path.endswith('/'): return super().do_GET()
            f = f / 'index.html'
        if f.is_file() and f.suffix in ('.html', '.js'):
            t = f.read_text()
            for port, url, _ in S: t = t.replace(url, f'http://localhost:{port}/')
            return self.out(t.encode(), 'text/html; charset=utf-8' if f.suffix == '.html' else 'text/javascript')
        super().do_GET()
    def out(self, b, kind):
        self.send_response(200); self.send_header('Content-Type', kind); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
for port, url, d in S:
    threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(H, directory=str(d))).serve_forever).start(); print(f'http://localhost:{port}/  {url}')
