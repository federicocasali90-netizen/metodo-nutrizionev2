"""Piccolo server locale che riceve i file dagli strumenti in tools/ e li salva
nel sito:
  - i modelli .glb da esporta-modelli.html  → cartella models/
  - index.html aggiornato da genera-html.html → cartella principale

Uso, dalla cartella principale del sito (in un Terminale):
    python3 tools/salva_file.py
e in un secondo Terminale:
    python3 -m http.server 8000
Poi apri lo strumento con ?salva=http://localhost:8799, ad esempio:
    http://localhost:8000/tools/genera-html.html?salva=http://localhost:8799
"""

import os
import re
from http.server import BaseHTTPRequestHandler, HTTPServer

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
PORT = 8799


class Handler(BaseHTTPRequestHandler):
    def _cors(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'PUT, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')

    def _reply(self, code):
        self.send_response(code)
        self._cors()
        self.end_headers()

    def do_OPTIONS(self):
        self._reply(204)

    def do_PUT(self):
        name = os.path.basename(self.path)
        if re.fullmatch(r'[a-z0-9_-]+\.glb', name):
            target = os.path.join(ROOT, 'models', name)
        elif name == 'index.html':
            target = os.path.join(ROOT, 'index.html')
        else:
            return self._reply(400)
        data = self.rfile.read(int(self.headers.get('Content-Length', 0)))
        os.makedirs(os.path.dirname(target), exist_ok=True)
        with open(target, 'wb') as f:
            f.write(data)
        print(f'salvato {os.path.relpath(target, ROOT)} ({len(data) // 1024} KB)')
        self._reply(200)


if __name__ == '__main__':
    print(f'In ascolto su http://localhost:{PORT} · salvo i file in {ROOT}')
    HTTPServer(('127.0.0.1', PORT), Handler).serve_forever()
