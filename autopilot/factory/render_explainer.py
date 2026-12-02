#!/usr/bin/env python3
"""Render a designed explainer Short (1080x1920, 30 fps): stock footage on top, data cards below,
word-timed captions, a source line on every scene. Built for Raj Chaupal's "आज की खबर, कल का इतिहास".

    python3 render_explainer.py <package.json> <out.mp4>

Writes <out.mp4>, <out>.check.jpg (one frame per scene, for the mandatory look before publishing)
and <out>.json (durations, footage used, credits).

Package (see explainer/example-lok-sabha-543.json):
  brand, tag, voice?, rate?, scenes: [
    { vo: "spoken Hindi text",
      bg: {pexels_video: id} | {pexels_photo: id} | {query: "english words"},   # pin ids after looking
      layout: "lower" (default: footage visible in the top half) | "full" (charts),
      source: "स्रोत: ...",
      blocks: [ {type, at?, ...} ] }
  ]
Block types: kicker{text} h1{text} big{to} chips{items[]} card{label?,value,big?,accent?}
  bars{rows[{label,value,pct,color?}]} stamp{text} columns{items[{label,value,accent?}]}
  side{who,text,color: blue|red} check{text,done?} cta{text} spacer{h}
`at`: seconds, or "cue:<word>" = when that word is spoken (+ optional "+0.5").
Needs: PEXELS_API_KEY, edge-tts, playwright + Chrome, ffmpeg, Noto Sans Devanagari in ~/.fonts.
"""
import asyncio, html, json, os, re, ssl, subprocess, sys, tempfile, urllib.parse, urllib.request
from pathlib import Path

W, H, FPS, PAD = 1080, 1920, 30, 0.35
SAF = '#F2A93B'
BRAND = {'rajchaupal': ('राज <b>चौपाल</b>', 'hi-IN-MadhurNeural'),
         'rajstudy': ('Raj <b>Study</b>', 'hi-IN-MadhurNeural'),
         'r2bot': ('R2<b>BOT</b>', 'en-US-AndrewMultilingualNeural')}
UA = {'User-Agent': 'autopilot-factory'}


def sh(*a):
    subprocess.run(list(a), check=True, capture_output=True)


# ---------- voice ----------
async def _voice(text, voice, rate, mp3):
    import edge_tts, edge_tts.communicate as ec
    if os.environ.get('SSL_CERT_FILE'):
        ec._SSL_CTX = ssl.create_default_context(cafile=os.environ['SSL_CERT_FILE'])
    last = None
    for _ in range(5):
        words = []
        try:
            c = edge_tts.Communicate(text, voice, rate=rate, boundary='WordBoundary')
            with open(mp3, 'wb') as f:
                async for ch in c.stream():
                    if ch['type'] == 'audio':
                        f.write(ch['data'])
                    elif ch['type'] == 'WordBoundary':
                        s = ch['offset'] / 1e7
                        words.append([ch['text'], s, s + ch['duration'] / 1e7])
            if words:
                return words
        except Exception as e:  # noqa: BLE001 - the free service drops requests now and then
            last = e
    raise SystemExit(f'voice failed: {last}')


# ---------- footage ----------
def pexels(path, key):
    req = urllib.request.Request('https://api.pexels.com/' + path, headers={'Authorization': key, **UA})
    return json.load(urllib.request.urlopen(req, timeout=30))


def portrait_file(v):
    fs = [f for f in v.get('video_files', []) if f.get('height') and f.get('width') and f['height'] >= f['width'] and 720 <= f['height'] <= 2160]
    return sorted(fs, key=lambda f: abs(f['height'] - 1920))[0]['link'] if fs else None


def fetch(url, dest):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=180) as r, open(dest, 'wb') as f:
        f.write(r.read())


def background(bg, dur, key, tmp, i, used):
    """Returns (path of a dur-second 1080x1920 clip, credit dict)."""
    out = tmp / f'bg{i}.mp4'
    if 'pexels_photo' in bg:
        p = pexels(f"v1/photos/{int(bg['pexels_photo'])}", key)
        src = tmp / f'p{i}.jpg'; fetch(p['src']['large2x'], src)
        n = int(dur * FPS) + 2
        yfrac = float(bg.get('y', 0.5))
        sh('ffmpeg', '-v', 'error', '-y', '-loop', '1', '-i', str(src), '-t', f'{dur}', '-vf',
           f"scale=1350:2400:force_original_aspect_ratio=increase,crop=1350:2400:(iw-1350)/2:(ih-2400)*{yfrac},"
           f"zoompan=z='1+0.12*on/{n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s={W}x{H}:fps={FPS},format=yuv420p",
           '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', str(out))
        return out, {'pexels_photo': p['id'], 'url': p['url'], 'by': p.get('photographer')}
    if 'pexels_video' in bg:
        v = pexels(f"videos/videos/{int(bg['pexels_video'])}", key)
    else:
        q = urllib.parse.urlencode({'query': bg['query'], 'orientation': 'portrait', 'per_page': 15})
        vids = [v for v in pexels(f'videos/search?{q}', key).get('videos', []) if v['id'] not in used and portrait_file(v)]
        if not vids:
            raise SystemExit(f"no footage for {bg['query']!r}: pin a pexels_video or pexels_photo")
        v = vids[0]
    link = portrait_file(v)
    if not link:
        raise SystemExit(f"pexels video {v['id']} has no portrait file")
    used.add(v['id'])
    src = tmp / f'v{i}.mp4'; fetch(link, src)
    sh('ffmpeg', '-v', 'error', '-y', '-stream_loop', '-1', '-i', str(src), '-t', f'{dur}', '-an', '-vf',
       f'scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS},eq=brightness=-0.06:saturation=0.9',
       '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', str(out))
    return out, {'pexels_video': v['id'], 'url': v['url'], 'by': (v.get('user') or {}).get('name')}


# ---------- page ----------
CSS = f"""
@font-face{{font-family:N;src:url('file://{Path.home()}/.fonts/NotoSansDevanagari.ttf')}}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{width:{W}px;height:{H}px;overflow:hidden;font-family:N,Inter,sans-serif;color:#fff;background:transparent}}
.shade{{position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,12,30,.55) 0%,rgba(6,12,30,0) 14%,rgba(6,12,30,0) 34%,rgba(6,12,30,.78) 52%,rgba(6,12,30,.92) 100%)}}
.prog{{position:absolute;top:0;left:0;height:10px;background:{SAF}}}
.top{{position:absolute;top:70px;left:70px;right:70px;display:flex;justify-content:space-between;align-items:center}}
.logo{{font-weight:800;font-size:46px;text-shadow:0 3px 12px rgba(0,0,0,.8)}} .logo b{{color:{SAF}}}
.tag{{font-size:30px;font-weight:700;padding:10px 24px;border-radius:40px;background:rgba(10,18,42,.7);color:{SAF};border:2px solid rgba(242,169,59,.6)}}
.stage{{position:absolute;left:70px;right:70px;display:flex;flex-direction:column}}
.stage.lower{{top:820px;height:600px;justify-content:flex-start;gap:24px}}
.stage.full{{top:560px;height:900px;justify-content:flex-end;gap:22px}}
.cap{{position:absolute;left:60px;right:60px;top:1540px;text-align:center;font-size:62px;font-weight:800;line-height:1.35;text-shadow:0 4px 18px rgba(0,0,0,.8)}}
.cap span.on{{color:{SAF}}}
.src{{position:absolute;left:70px;right:70px;bottom:70px;font-size:28px;color:rgba(255,255,255,.7);border-top:2px solid rgba(255,255,255,.18);padding-top:20px}}
.rv{{opacity:0}}
.kicker{{font-size:38px;font-weight:700;color:{SAF};text-shadow:0 3px 14px rgba(0,0,0,.9)}}
.h1{{font-size:72px;font-weight:800;line-height:1.2;text-shadow:0 4px 18px rgba(0,0,0,.8)}}
.big{{font-size:240px;font-weight:900;line-height:1;color:{SAF};letter-spacing:-5px;text-shadow:0 8px 30px rgba(0,0,0,.7)}}
.card{{background:rgba(10,18,42,.84);border:2px solid rgba(255,255,255,.18);border-radius:32px;padding:26px 36px}}
.card.accent{{border-color:{SAF}}}
.card .t{{font-size:34px;color:rgba(255,255,255,.75);font-weight:700}}
.card .v{{font-size:56px;font-weight:800;line-height:1.2}}
.card .b{{font-size:110px;font-weight:900;line-height:1.05;color:{SAF}}}
.chips{{display:flex;gap:22px;flex-wrap:wrap}}
.chip{{font-size:40px;font-weight:800;padding:14px 28px;border-radius:24px;background:#fff;color:#0d1733}}
.barrow{{display:flex;align-items:center;gap:26px;font-size:44px;font-weight:800;text-shadow:0 4px 16px rgba(0,0,0,.9)}}
.barrow .lab{{width:170px}} .bar{{height:80px;border-radius:18px;width:0}}
.stamp{{font-size:80px;font-weight:900;color:#2fb36a;border:8px solid #2fb36a;border-radius:26px;padding:6px 40px;align-self:flex-start;transform:rotate(-6deg)}}
.cols{{display:flex;align-items:flex-end;gap:60px;height:380px;padding:0 20px;border-bottom:4px solid rgba(255,255,255,.35);flex-shrink:0}}
.col{{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:16px;position:relative}}
.col .num{{font-size:64px;font-weight:900;text-shadow:0 4px 16px rgba(0,0,0,.9)}}
.col .yr{{position:absolute;bottom:-62px;font-size:36px;font-weight:700;color:rgba(255,255,255,.8)}}
.colbar{{width:100%;border-radius:22px 22px 0 0;background:linear-gradient({SAF},#c8781a);height:0}}
.side{{display:flex;gap:28px;align-items:flex-start}} .side .who{{flex:0 0 200px;font-size:42px;font-weight:900;padding:14px 0;text-align:center;border-radius:24px}}
.side .say{{font-size:44px;font-weight:700;line-height:1.35}}
.check{{display:flex;gap:30px;align-items:center;font-size:56px;font-weight:800;text-shadow:0 4px 16px rgba(0,0,0,.9)}}
.box{{width:90px;height:90px;border-radius:22px;border:5px solid rgba(255,255,255,.7);display:flex;align-items:center;justify-content:center;font-size:62px;flex:0 0 90px}}
.box.ok{{background:#2fb36a;border-color:#2fb36a}}
.cta{{font-size:58px;font-weight:900;color:#0d1733;background:{SAF};border-radius:30px;padding:28px 40px;text-align:center}}
"""
JS = """
function ease(p){p=Math.max(0,Math.min(1,p));return 1-Math.pow(1-p,3)}
window.seek=function(t){
 document.querySelectorAll('.rv').forEach(e=>{const p=ease((t-parseFloat(e.dataset.at))/0.45);e.style.opacity=p;e.style.transform='translateY('+(1-p)*40+'px)'});
 document.querySelectorAll('.grow').forEach(e=>{const p=ease((t-parseFloat(e.dataset.at))/0.9);e.style.width=(p*e.dataset.w)+'%'});
 document.querySelectorAll('.growh').forEach(e=>{const p=ease((t-parseFloat(e.dataset.at))/0.9);e.style.height=(p*e.dataset.h)+'px'});
 document.querySelectorAll('.count').forEach(e=>{const p=ease((t-parseFloat(e.dataset.at))/1.3);e.textContent=Math.round(p*e.dataset.to)});
 const g=GROUPS.find(g=>t>=g.s&&t<g.e);const cap=document.querySelector('.cap');
 cap.innerHTML=g?g.w.map(w=>'<span class="'+(t>=w[1]?'on':'')+'">'+w[0]+'</span>').join(' '):'';
 document.querySelector('.prog').style.width=((OFF+t)/TOTAL*100)+'%';
}
"""
COLORS = {'saffron': SAF, 'grey': '#8a93ad', 'blue': '#2b5bd7', 'red': '#b8433a', 'green': '#2fb36a'}
E = html.escape


def resolve(at, words, default):
    if at is None:
        return default
    if isinstance(at, (int, float)):
        return float(at)
    m = re.match(r'cue:(.+?)(?:\+([\d.]+))?$', str(at))
    if m:
        for w, a, _ in words:
            if m.group(1) in w:
                return round(a + float(m.group(2) or 0), 2)
        print(f'warning: cue {m.group(1)!r} not spoken; using {default}', file=sys.stderr)
    return default


def blocks_html(blocks, words):
    out, auto = [], 0.0
    for b in blocks:
        at = resolve(b.get('at'), words, auto); auto = at + 0.3
        rv = lambda inner, cls='', a=at: f'<div class="rv {cls}" data-at="{a}">{inner}</div>'
        t = b['type']
        if t == 'kicker': out.append(rv(f'<div class="kicker">{E(b["text"])}</div>'))
        elif t == 'h1': out.append(rv(f'<div class="h1">{E(b["text"])}</div>'))
        elif t == 'big': out.append(f'<div class="big count" data-at="{at}" data-to="{int(b["to"])}">0</div>')
        elif t == 'chips': out.append(rv('<div class="chips">' + ''.join(f'<div class="chip">{E(c)}</div>' for c in b['items']) + '</div>'))
        elif t == 'card':
            inner = (f'<div class="t">{E(b["label"])}</div>' if b.get('label') else '') + (f'<div class="b">{E(b["big"])}</div>' if b.get('big') else '') + f'<div class="v">{E(b["value"])}</div>'
            out.append(rv(f'<div class="card{" accent" if b.get("accent") else ""}">{inner}</div>'))
        elif t == 'bars':
            for k, r in enumerate(b['rows']):
                a = at + k * 0.9
                out.append(f'<div class="barrow">{rv(E(r["label"]), "lab", a)}<div class="bar grow" data-at="{a}" data-w="{r["pct"]}" style="background:{COLORS.get(r.get("color","saffron"), SAF)}"></div>{rv(E(str(r["value"])), "", a + 0.7)}</div>')
        elif t == 'stamp': out.append(rv(f'<div class="stamp">{E(b["text"])}</div>'))
        elif t == 'columns':
            mx = max(i['value'] for i in b['items'])
            cols = []
            for k, it in enumerate(b['items']):
                a = resolve(it.get('at'), words, at + k * 0.6)
                col = f' style="color:{SAF}"' if it.get('accent') else ''
                cols.append(f'<div class="col">{rv(f"<div class=num{col}>{E(str(it["value"]))}</div>", "", a + 0.3)}<div class="colbar growh" data-at="{a}" data-h="{round(330 * it["value"] / mx)}"></div><div class="yr">{E(it["label"])}</div></div>')
            out.append(f'<div class="cols">{"".join(cols)}</div><div style="height:80px;flex-shrink:0"></div>')
        elif t == 'side':
            out.append(rv(f'<div class="card side"><div class="who" style="background:{COLORS.get(b.get("color","blue"))}">{E(b["who"])}</div><div class="say">{E(b["text"])}</div></div>'))
        elif t == 'check':
            out.append(rv(f'<div class="check"><div class="box{" ok" if b.get("done") else ""}">{"✓" if b.get("done") else ""}</div><div>{E(b["text"])}</div></div>'))
        elif t == 'cta': out.append(rv(f'<div style="height:30px"></div><div class="cta">{E(b["text"])}</div>'))
        elif t == 'spacer': out.append(f'<div style="height:{int(b.get("h", 40))}px;flex-shrink:0"></div>')
        else: raise SystemExit(f'unknown block type {t}')
    return ''.join(out)


def caption_groups(words, per):
    groups, cur = [], []
    for w in words:
        if cur and (len(cur) >= per or w[1] - cur[-1][2] >= 0.25):
            groups.append(cur); cur = []
        cur.append(w)
    if cur: groups.append(cur)
    res = []
    for k, g in enumerate(groups):
        nxt = groups[k + 1][0][1] if k + 1 < len(groups) else g[-1][2] + 0.4
        res.append({'s': g[0][1], 'e': min(nxt, g[-1][2] + 0.5), 'w': [[E(w[0]), w[1]] for w in g]})
    return res


def main(pkg_path, out_path):
    pkg = json.load(open(pkg_path)); out = Path(out_path)
    key = os.environ.get('PEXELS_API_KEY') or sys.exit('PEXELS_API_KEY is not set')
    logo, default_voice = BRAND[pkg.get('brand', 'rajchaupal')]
    voice, rate = pkg.get('voice', default_voice), pkg.get('rate', '+12%')
    tmp = Path(tempfile.mkdtemp(prefix='explainer-'))
    scenes = pkg['scenes']
    words = [asyncio.run(_voice(s['vo'], voice, rate, tmp / f'a{i}.mp3')) for i, s in enumerate(scenes)]
    dur = [round(w[-1][2] + PAD, 3) for w in words]; total = sum(dur); off = [sum(dur[:i]) for i in range(len(dur))]
    if not 20 <= total <= 90:
        print(f'warning: total {total:.1f}s is outside 20-90 s', file=sys.stderr)
    used, credits = set(), []
    for i, s in enumerate(scenes):
        bgp, cr = background(s['bg'], dur[i], key, tmp, i, used); credits.append(cr)
        layout = s.get('layout', 'lower')
        doc = f"""<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>
<div class="shade"></div><div class="prog"></div>
<div class="top"><div class="logo">{logo}</div><div class="tag">{E(pkg.get('tag', 'आज की खबर · कल का इतिहास'))}</div></div>
<div class="stage {layout}">{blocks_html(s['blocks'], words[i])}</div><div class="cap"></div><div class="src">{E(s.get('source', ''))}</div>
<script>const GROUPS={json.dumps(caption_groups(words[i], 4 if voice.startswith('hi') else 5), ensure_ascii=False)};const OFF={off[i]};const TOTAL={total};{JS}</script></body></html>"""
        (tmp / f's{i}.html').write_text(doc, encoding='utf-8')
    from playwright.sync_api import sync_playwright
    chrome = os.environ.get('CHROME', '/usr/bin/google-chrome')
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=chrome if Path(chrome).exists() else None, args=['--no-sandbox'])
        pg = b.new_page(viewport={'width': W, 'height': H})
        for i in range(len(scenes)):
            pg.goto(f'file://{tmp}/s{i}.html'); pg.wait_for_timeout(300)
            n = int(round(dur[i] * FPS)); part = tmp / f'm{i}.tmp.mp4'
            ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp / f'bg{i}.mp4'), '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'png', '-i', '-',
                                   '-filter_complex', '[0:v][1:v]overlay=shortest=1', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18',
                                   '-pix_fmt', 'yuv420p', '-r', str(FPS), str(part)], stdin=subprocess.PIPE)
            for f in range(n):
                pg.evaluate(f'seek({f / FPS})')
                ff.stdin.write(pg.screenshot(type='png', omit_background=True))
            ff.stdin.close()
            if ff.wait() != 0:
                raise SystemExit(f'scene {i} failed')
            os.replace(part, tmp / f'm{i}.mp4')
            sh('ffmpeg', '-v', 'error', '-y', '-i', str(tmp / f'a{i}.mp3'), '-af', f'apad,atrim=0:{dur[i]}', '-ar', '44100', '-ac', '2', str(tmp / f'a{i}.wav'))
        b.close()
    (tmp / 'v.txt').write_text(''.join(f"file 'm{i}.mp4'\n" for i in range(len(scenes))))
    (tmp / 'a.txt').write_text(''.join(f"file 'a{i}.wav'\n" for i in range(len(scenes))))
    sh('ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(tmp / 'v.txt'), '-c', 'copy', str(tmp / 'video.mp4'))
    sh('ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(tmp / 'a.txt'), '-c:a', 'pcm_s16le', str(tmp / 'audio.wav'))
    part = out.with_name(out.stem + '.tmp.mp4')
    sh('ffmpeg', '-v', 'error', '-y', '-i', str(tmp / 'video.mp4'), '-i', str(tmp / 'audio.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
       '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', str(part))
    os.replace(part, out)
    # one frame near the end of each scene, side by side: look at it before anything is published
    frames = []
    for i in range(len(scenes)):
        fr = tmp / f'c{i}.jpg'
        sh('ffmpeg', '-v', 'error', '-y', '-ss', f'{off[i] + dur[i] - 0.4:.2f}', '-i', str(out), '-frames:v', '1', '-vf', 'scale=360:-1', str(fr)); frames.append(fr)
    sh('ffmpeg', '-v', 'error', '-y', *sum([['-i', str(f)] for f in frames], []), '-filter_complex', f'hstack={len(frames)}', str(out) + '.check.jpg')
    meta = {'duration': round(total, 2), 'voice': f'edge:{voice}', 'scenes': len(scenes), 'footage': credits}
    json.dump(meta, open(str(out) + '.json', 'w'), ensure_ascii=False, indent=1)
    print(json.dumps(meta, ensure_ascii=False))


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
