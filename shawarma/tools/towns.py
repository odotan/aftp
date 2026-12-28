# Makes towns/xx.js, the lists behind the suggestions while someone types a town. python3 -I tools/towns.py FOLDER
# FOLDER holds geonamescache 3.0.2 from PyPI, unpacked (sha256 of the wheel b830e8942f2d58c7e68782dcf4dff2ffe8c4104a35ee881ed1ad4023cefcdba4). Its data is from geonames.org, CC BY 4.0.
import json, os, re, sys, unicodedata as u
data, out = sys.argv[1] + '/geonamescache/data/', os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'towns')
big, small = json.load(open(data + 'cities5000.json')), json.load(open(data + 'cities500.json'))
HOME = {'he': 'IL PS', 'ar': 'IL PS EG JO LB SY IQ SA AE KW QA BH OM YE MA DZ TN LY SD MR', 'ru': 'RU BY KZ KG', 'hi': 'IN', 'ja': 'JP', 'zh': 'CN TW HK MO SG', 'latin': 'IL PS'}
LETTERS = {'he': r"[א-ת '\"׳״.()-]+", 'ar': r"[ء-غف-ي '.()-]+", 'ru': r"[А-Яа-яЁё '.()-]+", 'hi': r"[\u0900-\u097f '.()-]+", 'ja': r"[\u3040-\u30ff・ー ]+", 'zh': r"[\u4e00-\u9fff·]+"}
def plain(s): return re.sub('[\u0591-\u05bd\u05bf-\u05c7\u064b-\u0652\u200b-\u200f]', '', u.normalize('NFC', s).replace('\u05be', '-').replace('–', '-')).strip()
def key(s): return re.sub(r"[\s'’‘`ʼʻ\"׳״.()-]+", ' ', ''.join(c for c in u.normalize('NFD', s.lower()) if not u.combining(c))).strip()
def names(t, script):
    if script == 'latin':
        more = [n for n in t['alternatenames'] if n[:1].isupper() and not n.isupper() and re.fullmatch(r"[A-Za-zÀ-ɏ '.-]+", n)] if t['population'] >= 300000 else []
        all = [t['name'], *more]
    else:
        wanted = LETTERS[script] if not (script == 'ja' and t['countrycode'] == 'JP') else r"[\u3040-\u30ff\u4e00-\u9fff・ー ]+"
        all = [plain(n) for n in t['alternatenames']]; all = [n for n in all if len(n) > 1 and re.fullmatch(wanted, n)]
        if script == 'ja' and t['countrycode'] == 'JP': all.sort(key=lambda n: not re.search(r'[\u4e00-\u9fff]', n))
    if script == 'he': all.sort(key=len)
    seen, kept = set(), []
    for n in all:
        k = key(n)
        if k and k not in seen and not any(k.startswith(o + ' ') for o in seen): seen.add(k); kept.append(n)
    return kept[:40 if script == 'latin' else 3]
for script in ['latin', *LETTERS]:
    own = HOME[script].split(); near = {k: t for k, t in small.items() if t['countrycode'] in ('IL', 'PS')} if 'IL' in own else {}
    towns = sorted({**big, **near}.values(), key=lambda t: -t['population']); lines = []
    for t in towns:
        if t['population'] < 15000 and t['countrycode'] not in own or t.get('featurecode') == 'PPLX': continue
        ns = names(t, script)
        if ns: lines.append(f"{';'.join(ns)}|{t['latitude']:.3f}|{t['longitude']:.3f}|{t['countrycode']}")
    open(f'{out}/{script}.js', 'w', encoding='utf8').write('// Towns, the biggest first: names, latitude, longitude, country. From geonames.org, CC BY 4.0, by tools/towns.py.\nSOURCES.list(' + json.dumps(script) + ', `' + '\n'.join(lines).replace('`', "'").replace('\\', '') + '`)\n')
    print(script, len(lines))
