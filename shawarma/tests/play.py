# Plays the app in WebKit, the iPhone's engine, with stub.js in place of the network. python3 tests/play.py [folder for pictures]
# Needs gir1.2-webkit2-4.1, python3-gi, python3-gi-cairo and an X display (Xvfb).
import functools, http.server, os, shutil, sys, tempfile, threading
import gi
gi.require_version('Gtk', '3.0'); gi.require_version('WebKit2', '4.1')
from gi.repository import GLib, Gtk, WebKit2
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); site = tempfile.mkdtemp(); pictures = sys.argv[1] if len(sys.argv) > 1 else None
shutil.copytree(root, site, dirs_exist_ok=True); shutil.copy(root + '/tests/stub.js', site)
page = open(site + '/index.html').read(); open(site + '/index.html', 'w').write(page.replace('<script src="core.js', '<script src="stub.js"></script><script src="core.js'))
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(*a): pass
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site)); threading.Thread(target=server.serve_forever, daemon=True).start()
HELP = "const $=s=>document.querySelector(s),B=t=>[...document.querySelectorAll('button,a')].find(b=>b.textContent.includes(t)),tab=n=>document.querySelectorAll('nav button')[n].click(),names=()=>[...document.querySelectorAll('.row b')].map(b=>b.textContent.replace('Test ','')).join('|'),title=()=>$('h1').textContent;"
# what is pressed, and what stands there right after
STEPS = [
  ('first', "return title()", 'Get Shawarma'),
  ('press', "B('Show what').click();return title()", 'Looking around you'),
  ('list', "return names()", 'Shawarma A|Shoarma B|Döner C|No name on the map'),
  ('asked', "const a=asked.map(x=>decodeURIComponent(x.replace(/\\+/g,' ')));return [a.length,/places\\?at=[-\\d,;]+ $/.test(a[0]),a[1].includes('around:4200,52.091,5.121'),/sub=geo:52.091,5.121\\?u=4200/.test(a[2]),/prices\\?at=[-\\d,;]+ $/.test(a[3])].join()", '4,true,true,true,true'),
  ('place', "B('Shoarma B').click();$('#much').value='7,50';$('#coin').value='EUR';$('#coin').onchange();B('Keep this').click();return [$('main').textContent.includes('Mo-Su 12:00-22:00'),B('Its menu').href,$('.price b').textContent.replace(/\\s/g,'')].join()", 'true,https://b.example/menu,€7.50'),
  ('wrong', "$('#much').value='abc';B('Keep this').click();return $('main').textContent.includes('Write the price as a number')", 'true'),
  ('menu', "const c=document.createElement('canvas');c.width=2400;c.height=1200;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,2400,1200);x.fillStyle='#000';x.font='100px sans-serif';['Shoarma pita  7.50','Dürüm shoarma  9.00','Cola  2.50'].forEach((t,i)=>x.fillText(t,200,300+i*250));c.toBlob(b=>{const d=new DataTransfer();d.items.add(new File([b],'menu.png',{type:'image/png'}));const f=$('input[type=file]');f.files=d.files;f.dispatchEvent(new Event('change'))});return title()", 'Test Shoarma B'),
  ('wait', "return ''", ''),
  ('read', "const b=JSON.parse(asked.at(-1).split('/read ')[1]);return [title(),b.photo.startsWith('data:image/jpeg;base64,/9j/'),b.photo.length<1.5e6,$('.photo').naturalWidth,[...document.querySelectorAll('.item input')].map(x=>x.value).join('/')].join()", 'Check the prices,true,true,1600,7.50/9/2.50'),
  ('fix', "const i=document.querySelectorAll('.item input')[1];i.value='x';i.dispatchEvent(new Event('input'));B('Share these').click();const t=$('main').textContent.includes('Write the price as a number');const j=document.querySelectorAll('.item input')[1];j.value='9,50';j.dispatchEvent(new Event('input'));document.querySelectorAll('.off')[2].click();B('Share these').click();return t", 'true'),
  ('shared', "const b=JSON.parse(asked.at(-1).split('/add ')[1]);return [title(),b.place,b.menu,JSON.stringify(b.items),[...document.querySelectorAll('.price b')].map(x=>x.textContent.replace(/\\s/g,'')).join('/')].join()", 'Test Shoarma B,w2,abc,[{"i":0,"form":"pita","amount":7.5},{"i":1,"form":"roll","amount":9.5}],€7.50/€9.50'),
  ('still', "const row=t=>[...document.querySelectorAll('.price')].find(x=>x.textContent.includes(t));row('Shoarma pita').querySelector('button').click();const n=document.querySelectorAll('.fix button').length;$('#fix').value='x';$('#fix').form.requestSubmit();return n+' '+$('.fix').textContent.includes('Write the price as a number')", "3 true"),
  ('fixed', "const row=t=>[...document.querySelectorAll('.price')].find(x=>x.textContent.includes(t));$('#fix').value='8,20';$('#fix').form.requestSubmit();return ''", ""),
  ('fixed2', "const row=t=>[...document.querySelectorAll('.price')].find(x=>x.textContent.includes(t));const b=JSON.parse(asked.at(-1).split('/say ')[1]);const t=$('.told').textContent;row('Shoarma pita').querySelector('button').click();B('Still right').click();return [b.what,b.to,b.dish,t,!!$('.fix')].join()", "now,8.2,Shoarma pita,Thank you. Everyone sees it now.,false"),
  ('said', "return [/still/.test(asked.at(-1)),$('.told').textContent==='Thank you.'].join()", 'true,true'),
  ('price', "document.querySelectorAll('.stars button')[3].click();B('Back').click();B('Price').click();return names()+' '+$('.rest').textContent", 'Shoarma B|Shawarma A|No name on the map|Döner C 2 places without a price yet'),
  ('made', "const m=[...document.querySelectorAll('.row .made')];return [m.length,m.every(x=>x.textContent.endsWith('not real')),!!$('.test'),SCREENS.mine.prices.length].join()", '2,true,true,1'),
  ('quality', "B('Quality').click();return names().split('|')[0]+' '+$('.big').textContent", 'Shoarma B 4 of 51 mark'),
  ('plate', "B('Distance').click();document.querySelector('.plate [data-i=\"2\"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));return title()", 'Test Döner C'),
  ('send', "tab(1);Object.defineProperty(navigator,'share',{value:async x=>{window.got=x.url},configurable:true});B('Send my').click();const c=CORE.unpack(got.split('#from=')[1]);return [c.prices.length,c.prices[0].amount,c.marks.w2,Object.keys(c.places)].join()", '1,8.2,4,w2'),
  ('own', "$('#paste').value=got;$('#paste').form.requestSubmit();return title()", 'Around you'),
  ('paste', "SCREENS.mine.me='someoneelse1';tab(1);$('#paste').value='look: '+got;$('#paste').form.requestSubmit();const t=title();B('Add them').click();return [t,CORE.prices(SCREENS.mine,'w2').length,CORE.marks(SCREENS.mine,'w2').length].join()", 'Someone sent you prices,2,2'),
  ('bad', "tab(1);$('#paste').value='hello';$('#paste').form.requestSubmit();return $('main').textContent.includes('That isn’t a link with prices')", 'true'),
  ('hash', "location.hash='#from='+got.split('#from=')[1];return ''", ''),
  ('arrived', "const t=title()+location.hash;B('No thanks').click();window.refuse=1;B('Look again').click();return t", 'Someone sent you prices'),
  ('refused', "const t=title();$('#town').value='Vien';$('#town').dispatchEvent(new Event('input'));return t", 'The page can’t see where you are'),
  ('towns', "const f=[...document.querySelectorAll('.found button')].map(b=>[...b.children].map(c=>c.textContent).join(', '));window.n=asked.length;return [f.length,f.includes('Vienna, Austria'),$('.found').getBoundingClientRect().right<=innerWidth].join()", '6,true,true'),
  ('pick', "[...document.querySelectorAll('.found button')].find(b=>b.textContent==='ViennaAustria').click();return ''", ''),
  ('town', "return [title(),/around:4200,48\\.20\\d,16\\.37\\d\\)/.test(decodeURIComponent(asked.slice(n).join())),asked.slice(n).some(a=>a.includes('nominatim'))].join()", 'Vienna,true,false'),
  ('money', "const v=JSON.parse(localStorage.getItem('shawarma.view')).money;return [JSON.parse(localStorage.getItem('shawarma.last')).here.country,Object.values(v||{})].join()", 'AT,EUR'),
  ('week', "window.refuse=0;B('Look again').click();return ''", ''),
  ('back', "const n=asked.length;window.n=n;B('Look again').click();return ''", ''),
  ('kept', "return [title(),asked.slice(n).filter(a=>!a.includes('/shawarma/prices')).length].join()", 'Around you,0'),
  ('broken', "window.broken=1;localStorage.removeItem('x');SCREENS.set('r',10000);return ''", ''),
  ('failed', "return [title(),$('h2').textContent,document.querySelectorAll('.row').length].join()", 'Around you,The map didn’t answer,4'),
  ('forget', "window.broken=0;tab(1);B('Forget everything').click();B('Yes, forget').click();return [title(),Object.keys(localStorage).filter(k=>k.startsWith('shawarma')).length].join()", 'Get Shawarma,0'),
  ('nothing', "window.broken=1;B('Show what').click();return ''", ''),
  ('failed2', "const n=asked.length;window.n=n;window.broken=0;return [title(),!!B('Try again'),/by itself at \\d+:\\d\\d/.test($('main').textContent)].join()", 'The map didn’t answer,true,true'),
  ('patient', "$('#town').value='Ringstrasse 1, Vienna';$('#town').form.requestSubmit();return ''", ''),
  ('patient2', "return [title(),$('#town').value,asked.slice(n).filter(a=>a.includes('overpass')).length].join()", 'The map didn’t answer for Vienna,Vienna,0'),
  ('server', "window.held=[{id:'n77',lat:48.201,lon:16.37,kind:'shawarma',name:'Kept S'},{id:'n78',lat:48.4,lon:16.37,kind:'shawarma',name:'Too far'}];window.n=asked.length;B('Look there').click();return title()", 'Looking around Vienna'),
  ('server2', "window.held=null;return [title(),names(),$('#town').value,asked.slice(n).filter(a=>a.includes('overpass')).length].join('|')", 'Vienna|Kept S|Vienna|0'),
  ('site', "const d=new Date().toISOString().slice(0,10);SITES.n77={page:'https://s.example/menu',seen:d,cur:'EUR',items:[['S pita','pita',7]]};SCREENS.show('n77');const r=$('.price'),l=r.querySelector('a');return [r.querySelector('b').textContent.replace(/\\s/g,''),l.textContent,l.href,!!$('.price.made')].join('|')", '€7|On its website, today|https://s.example/menu|false'),
  ('site2', "$('.price button').click();const still=!!B('Still right');$('#fix').value='7.5';$('#fix').form.requestSubmit();return still", 'false'),
  ('site3', "const b=JSON.parse(asked.findLast(a=>a.includes('/add ')).split('/add ')[1]),t=[...document.querySelectorAll('.price b')].map(b=>b.textContent.replace(/\\s/g,'')).join();delete SITES.n77;return [b.place,b.items[0].amount,t].join('|')", 'n77|7.5|€7.50'),
  ('fresh', "tab(1);B('Forget everything').click();B('Yes, forget').click();return title()", 'Get Shawarma'),
  ('add', "B('Show what').click();return ''", ""),
  ('add1', "B('Another town').click();const n=document.querySelectorAll('#town').length+' '+(document.activeElement===$('#town'));B('Another town').click();return n", "1 true"),
  ('add2', "B('Add a place').click();$('#name').value='My <b>corner</b>';$('#name').oninput();$('#name').form.requestSubmit();return [$('.told').textContent,!!$('.map')].join()", "Pick its spot first.,true"),
  ('late', "B('Where I am').click();B('On the map').click();return ''", ''),
  ('late2', "$('#name').form.requestSubmit();return $('.told').textContent", 'Pick its spot first.'),
  ('add3', "const n=document.querySelectorAll('.layer img').length>1;$('.map').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowUp'}));B('An address').click();$('#address').value='Ringstrasse 1, Vienna';$('#address').oninput();B('Find it').click();return n", "true"),
  ('add4', "const v=$('.map')&&$('#name').value;$('#name').form.requestSubmit();const p=Object.values(SCREENS.mine.places).at(-1);window.x=Object.keys(SCREENS.mine.places).at(-1);return [v,p.lat,p.lon,$('.told').textContent].join()", "My <b>corner</b>,48.2,16.37,On its way to our server."),
  ('waits', "const b=JSON.parse(asked.at(-1).split('/spot ')[1]);return [$('.told').textContent,b.name,b.lat,Object.keys(b)].join('|')", 'Waiting to be confirmed. Until then only you see it.|My <b>corner</b>|48.2|id,name,lat,lon'),
  ('own2', "$('.price button').click();$('#fix').value='40';$('#fix').form.requestSubmit();const t=[...document.querySelectorAll('.price b')].map(b=>b.textContent.replace(/\\s/g,'')).join();return t", "€40"),
  ('added', "const t=title()+' '+document.querySelectorAll('h1 b').length;tab(1);const l=B('My <b>corner</b>');l.click();return t+' '+title()", "My <b>corner</b> 0 My <b>corner</b>"),
  ('there', "window.how={[x]:'waits'};B('Back').click();SCREENS.find({lat:48.2,lon:16.37,name:'Vienna'});return ''", ''),
  ('stand', "const n=names(),w=[...document.querySelectorAll('.facts')].some(f=>f.textContent.includes('Waiting to be'));const now=Date.now;Date.now=()=>now()+4e4;window.how={[x]:'on'};SCREENS.set('r',10000);return n.includes('corner')+' '+w", 'true true'),
  ('stand2', "const t=$('.fill h2').textContent;SCREENS.show(x);return [t,!!B('Take this place off'),!!$('.told'),document.body.textContent.includes('it was confirmed')].join('|')", 'My <b>corner</b> is confirmed. Everyone sees it now.|false|false|true'),
  ('give2', "window.n=asked.length;$('.price button').click();$('#fix').value='41';$('#fix').form.requestSubmit();return ''", ''),
  ('give3', "return asked.slice(n).some(a=>a.includes('/add')&&a.includes(x))", 'true'),
  ('beside', "B('Back').click();B('Add a place').click();$('#name').value='bad.example';$('#name').oninput();$('#name').form.requestSubmit();const a=$('.told').textContent;$('#name').value='Beside';$('#name').oninput();B('An address').click();$('#address').value='Vienna';$('#address').oninput();B('Find it').click();return a", 'Write only the name of the place.'),
  ('beside2', "$('#name').form.requestSubmit();const a=$('.told').textContent;B('Open it').click();return a+'|'+title()", 'There’s a place at this spot already: My <b>corner</b>|My <b>corner</b>'),
  ('down', "const now=Date.now;Date.now=()=>now()+4e4;window.how={[x]:'no'};B('Back').click();SCREENS.set('r',3000);return ''", ''),
  ('down2', "SCREENS.show(x);const a=$('.told').textContent;B('Take this place off').click();return a+'|'+names().includes('corner')", 'It wasn’t confirmed, so it stays on this phone only.|false'),
  ('alone', "B('Add a place').click();$('#name').value='Mine';$('#name').oninput();$('.check input').click();$('.map').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowUp'}));window.n=asked.length;$('#name').form.requestSubmit();return $('.panel:not(.fill) .told').textContent+'|'+asked.slice(n).filter(a=>a.includes('/spot')).length", 'It’s added, on this phone.|0'),
  ('offer', "window.broken=1;B('Show it to').click();return ''", ''),
  ('offer2', "window.broken=0;const a=$('.told').textContent;B('Show it to').click();return a", 'It didn’t reach our server. It’s kept on this phone.'),
  ('offer3', "const a=$('.told').textContent;B('Take this place off').click();return a", 'Waiting to be confirmed. Until then only you see it.'),
  ('offer4', "return asked.at(-1).includes('/unspot')+' '+names().includes('Mine')", 'true false'),
  ('home', "SCREENS.find();return ''", ''),
  ('part', "window.heard=[];addEventListener('message',e=>{heard.push(e.data);if(e.data.height)$('iframe').style.height=e.data.height+'px'});document.body.innerHTML='<iframe src=\"/?lang=en&part\"></iframe>';$('iframe').style.cssText='flex:none;border:0;width:100%;height:50px';return ''", ''),
  ('part2', "const d=$('iframe').contentDocument,s=e=>getComputedStyle(e);window.d=d;return [d.documentElement.scrollHeight===$('iframe').clientHeight,s(d.body).backgroundColor,s(d.querySelector('main')).overflowY,d.querySelector('nav').getBoundingClientRect().top,heard.some(m=>m.top)].join('|')", 'true|rgba(0, 0, 0, 0)|visible|0|true'),
  ('part3', "d.querySelectorAll('.row')[2].click();heard.length=0;d.querySelector('.back').click();return ''", ''),
  ('part4', "return heard.some(m=>m.to>200)", 'true'),
]
view = WebKit2.WebView.new_with_context(WebKit2.WebContext.new_ephemeral()); window = Gtk.OffscreenWindow(); window.add(view); view.set_size_request(375, 780); window.show_all()
view.get_settings().set_enable_write_console_messages_to_stdout(True); bad = 0
def step(i):
    if i == len(STEPS): Gtk.main_quit(); return False
    name, js, want = STEPS[i]
    def done(v, r):
        global bad
        try: got = v.evaluate_javascript_finish(r).to_string()
        except Exception as e: got = 'ERROR ' + str(e)
        if got != want: bad += 1; print('not ok', name, '\n  got ', got, '\n  want', want)
        def after():
            if not pictures: step(i + 1); return False
            def saved(v, r): v.get_snapshot_finish(r).write_to_png(f'{pictures}/{i:02d}-{name}.png'); step(i + 1)
            view.get_snapshot(WebKit2.SnapshotRegion.VISIBLE, WebKit2.SnapshotOptions.NONE, None, saved); return False
        GLib.timeout_add(220, after)
    view.evaluate_javascript('(()=>{' + HELP + js + '})()+""', -1, None, None, None, done); return False
view.connect('load-changed', lambda v, e: e == WebKit2.LoadEvent.FINISHED and GLib.timeout_add(500, step, 0))
view.load_uri(f'http://127.0.0.1:{server.server_port}/?lang=en'); GLib.timeout_add_seconds(50, Gtk.main_quit); Gtk.main()
shutil.rmtree(site); print(len(STEPS), 'steps,', bad, 'wrong'); sys.exit(bad > 0)
