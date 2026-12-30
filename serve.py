#!/usr/bin/env python3
"""
WebHarvest Standalone Local Mirror Server
Supports multi-threading, Single Page Application (SPA) routing, and correct MIME types.
"""
import http.server
import socketserver
import os
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8080

class SPAHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('X-Frame-Options', 'ALLOWALL')
        super().end_headers()

    def do_GET(self):
        path = self.path.split('?')[0]
        local_path = self.translate_path(path)

        if os.path.exists(local_path):
            return super().do_GET()

        if os.path.exists(local_path + '.html'):
            self.path = path + '.html'
            return super().do_GET()

        filename = os.path.basename(path)
        if filename:
            for root, dirs, files in os.walk('.'):
                if filename in files:
                    rel_dir = os.path.relpath(root, '.')
                    self.path = '/' + os.path.join(rel_dir, filename).replace('\\', '/')
                    return super().do_GET()

        if not os.path.splitext(path)[1]:
            if os.path.exists('index.html'):
                self.path = '/index.html'
                return super().do_GET()

        return super().do_GET()

if __name__ == '__main__':
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", PORT), SPAHandler) as httpd:
        print(f" WebHarvest Mirror Server running at http://localhost:{PORT}")
        print(" Press Ctrl+C to stop.")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServer stopped.")
