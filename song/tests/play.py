# Plays the app in WebKit, the iPhone's engine, with stub.js in place of the microphone: python3 tests/play.py
# Needs gir1.2-webkit2-4.1, python3-gi and an X display (Xvfb).
import functools, http.server, os, shutil, sys, tempfile, threading
import gi
gi.require_version('Gtk', '3.0'); gi.require_version('WebKit2', '4.1')
from gi.repository import GLib, Gtk, WebKit2
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); site = tempfile.mkdtemp(); shutil.copytree(root, site, dirs_exist_ok=True)
page = open(site + '/index.html').read(); open(site + '/index.html', 'w').write(page.replace('<script src="screens.js', '<script src="tests/stub.js"></script><script src="screens.js').replace('</body>', '<script src="tests/play.js"></script></body>'))
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(*a): pass
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site)); threading.Thread(target=server.serve_forever, daemon=True).start()
window = Gtk.OffscreenWindow(); window.set_default_size(390, 780); view = WebKit2.WebView.new_with_context(WebKit2.WebContext.new_ephemeral()); window.add(view); window.show_all()
said = ['nothing']
def look():
    def done(v, r):
        try: said[0] = v.evaluate_javascript_finish(r).to_string()
        except Exception as e: said[0] = str(e)
        if said[0].startswith('over'): Gtk.main_quit()
    view.evaluate_javascript("(window.over ? 'over\\n' : 'not yet\\n') + (window.seen || []).join('\\n')", -1, None, None, None, done); return True
GLib.timeout_add(500, look); GLib.timeout_add_seconds(40, Gtk.main_quit); view.load_uri(f'http://127.0.0.1:{server.server_port}/?lang=en'); Gtk.main()
print(said[0]); sys.exit(0 if said[0].endswith('all good') else 1)
