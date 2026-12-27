"""Builds the itir.net pages: index.html, llms.txt, robots.txt and sitemap.xml.

Run from anywhere:  python3 tools/build.py

Do not edit those four files by hand, they are overwritten. Edit instead:
  tools/source/*.txt      her own words, one paragraph per line
  tools/build.py          every other text, the picture lists and the page layout
  css/style.css, js/main.js, images/   used as they are

Needs macOS (sips reads the picture sizes). ffmpeg is needed only when a painting
is added to the gallery, to work out its glow colour (kept in source/glow.json).
"""
import re,html,json,subprocess,glob,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';S=R+'tools/source/'
E=lambda s:html.escape(s,quote=True)
def paras(f):
    with open(S+f+'.txt',encoding='utf-8') as t:return [p.strip() for p in t if p.strip()]
story=paras('story');tech=paras('technique');marb=paras('marbling-history')
assert len(story)==12 and len(tech)==5 and len(marb)==1
story[-1]+='”' if not story[-1].endswith('”') else ''
fs=sorted(glob.glob(R+'images/*.webp'));D={}
out=subprocess.run(['sips','-g','pixelWidth','-g','pixelHeight',*fs],capture_output=True,text=True).stdout
for f,w,h in re.findall(r'(\S[^\n]*\.webp)\n\s+pixelWidth: (\d+)\n\s+pixelHeight: (\d+)',out):D[os.path.basename(f)[:-5]]=(int(w),int(h))
def img(n,alt,sizes='(max-width:820px) 92vw, 420px',lazy=True):
    w,h=D[n];ss=f' srcset="images/{n}-720.webp 720w, images/{n}.webp {w}w" sizes="{sizes}"' if n+'-720' in D else ''
    return f'<img src="images/{n}.webp"{ss} width="{w}" height="{h}" alt="{E(alt)}"'+(' loading="lazy" decoding="async"' if lazy else '')+'>'
def link(n,alt,cap,**k):return f'<a href="images/{n}.webp" data-cap="{E(cap)}">{img(n,alt,**k)}</a>'
def fig(n,alt,cap,style=''):return f'<figure{style}>{link(n,alt,cap)}<figcaption>{E(cap)}</figcaption></figure>'
P=[('blue-orbit','Blue ellipses orbiting a pale, translucent sphere, scattered with small orange and green cells','80 × 70 cm'),
('red-spiral','Crimson petals and stones wound into a tight spiral around a pale centre',''),
('violet-vortex','Violet-blue bands of water swirling around flames of orange and white',''),
('blue-sails','Turquoise blades rising like sails or leaves from one corner, over blue and orange cells','70 × 70 cm, 2010 onwards'),
('red-garden','Deep red spiral crossed by white horizontal streaks, with green growing at its heart',''),
('moonlit-current','White sphere touched with red, carried in concentric teal currents','70 × 80 cm, 2010 onwards'),
('many-coloured-wheel','A wheel of blue, orange and green fragments turning around a small dark centre','130 × 100 cm, 2010 onwards'),
('coral-diptych','Coral diptych: two whirlpools, one red and one green, flowing into each other across the join',''),
('spiral-garden','Violet, green and orange cells spinning in rings around a bright green core','70 × 70 cm'),
('white-sun','White disc with a red heart, ringed by concentric blue and green cells','60 × 70 cm'),
('grey-tide','Grey and ochre whirlpool with a glowing pale centre, under a mauve wave',''),
('blue-thicket','Dense dark-blue ellipses with a red blade and scattered yellow and green leaves','70 × 70 cm'),
('blue-whirlpool','Deep blue whirlpool with threads of pale green light at its centre','130 × 130 cm, 2000–2010'),
('rose-ellipse','Rose and brown cells crossed by fine ellipses, a green sail at the centre','80 × 70 cm'),
('blue-nest','Pale blue currents wrapped around a tangled green nest','70 × 70 cm, 2000–2010'),
('plum-orbit','Plum-coloured whirlpool with one white and one yellow blade','70 × 70 cm'),
('violet-horizon','A sharp green curve rising over a dark violet field, under a misty mauve sky','70 × 70 cm'),
('dark-fan','White and grey blades opening like a fan over dark brown cells','70 × 70 cm')]
RB=[('violet, green and orange'),('deep blue with yellow and orange'),('turquoise with white blades'),('green with a red blade'),('golden yellow with a violet sphere'),('orange with a long blue blade'),('pink with a turquoise blade')]
med='Oil colour over marbling'
CF=S+'glow.json';GL=json.load(open(CF)) if os.path.exists(CF) else {}
for n,_,_ in P:
    if n not in GL:
        r,g,bl=subprocess.run(['ffmpeg','-v','error','-i',R+f'images/{n}.webp','-vf','scale=1:1:flags=area,format=rgb24','-f','rawvideo','-'],capture_output=True).stdout[:3]
        m=max(r,g,bl);lo=min(r,g,bl);GL[n]='#'+''.join('%02x'%int(40+200*((x-lo)/max(1,m-lo))) for x in(r,g,bl))
json.dump(GL,open(CF,'w'))
WIDE=['red-garden','moonlit-current','grey-tide'];reg=[p for p in P if p[0] not in WIDE];by={p[0]:p for p in P}
hang=reg[:6]+[by['red-garden']]+reg[6:9]+[by['moonlit-current']]+reg[9:12]+[by['grey-tide']]+reg[12:]
assert len(hang)==len(P)
def tile(n,a,c):
    w=n in WIDE;cap=c or med
    return f'<a href="images/{n}.webp" data-cap="{E(cap)}"{" class=wide" if w else ""} style="--r:{D[n][0]/D[n][1]:.3f};--g:{GL[n]}"><div>{img(n,a,sizes="100vw") if w else img(n,a)}</div><span>{E(cap)}{", detail. Open to see the whole painting" if w else ""}</span></a>\n'
wall=''.join(tile(*p) for p in hang)
seven=''.join(f'<a href="images/rainbow-{i}.webp" data-cap="Rainbow {i}, 60 × 60 cm">{img(f"rainbow-{i}",f"Rainbow {i}: abstract painting in {c}")}<span>Rainbow {i}</span></a>\n' for i,c in enumerate(RB,1))
L=[('age-8-watercolour','Watercolour of a small house among pink and turquoise trees','Age 8'),('1980s-teapot','Painting of a blue-white teapot on a dark green ground','1980s'),('1980s-child','Portrait in profile of a child with brown hair','1980s'),('1980s-green-dress','Portrait of a dark-haired woman in a green dress looking down','Cihangir Vefa Ozturk’s atelier, 1980s'),('1980s-woman-in-blue','Portrait of a woman with a necklace on a blue-grey ground','Cihangir Vefa Ozturk’s atelier, 1980s'),('marbling-1993','Marbled moon in white and blue on an ochre and black ground','Marbling, 1993'),('marbling-1995-coast','Framed marbling in coral, white and grey, like a coast seen from above','Marbling, 1995'),('marbling-1995-flower','Framed marbling of a pink flower with a yellow and red heart','Marbling, 1995'),('1990s-ember','Fiery orange core inside a dark blue whirl','1990–2000'),('1990s-golden-wave','Golden splashes over violet and blue waves','1990–2000'),('1990s-golden-spiral','Golden and blue spiral crossed by rays of light','1990–2000')]
strip=''.join(fig(*x) for x in L)
YR=[('1955','Born in Ankara. Started her first painting training with her grandfather, an architect, who taught her how to hold a pencil, mix colours, and see perspective and dimensions.'),
('1961','First watercolour exhibition at the Turkish American Association, and first press interview. The same year the artist Abidin Elderoglu taught her oil colour and how to hold the brush.'),
('1964','First mixed exhibition, at Sanat Sevenler Derneği, Ankara.'),
('METU','Studied at the Faculty of Architecture of Middle East Technical University, graduating in City and Regional Planning. She ran her own planning office and planned cities across Anatolia for more than a decade, while continuing her training with the artist Cihangir Vefa Ozturk.'),
('1993','Devoted herself to marbling, a nearly forgotten ancient art, to bring it a contemporary interpretation.'),
('1996','Forty paintings went on continuous exhibition at the Four Seasons Hotel Istanbul, formerly the Sultan Ahmet Prison.'),
('1997','Artistic Director, until 1999, of the Junior Chamber International art project introducing fine arts to children around the world. It received the Fifth Mottainai Grand Prix at the 1998 JCI World Congress, among projects from over 100 countries. From 1997 to 2005, 22 of her paintings hung in the METU Alumni Society Center.'),
('2011','First solo exhibition in Paris, followed by Brussels in 2012.')]
YI=dict(zip([y[0] for y in YR],['blue-whirlpool','red-spiral','violet-vortex-720','many-coloured-wheel','red-garden-720','blue-thicket','rainbow-7','rainbow-2']));Y=dict(YR);W=dict((x[0],x) for x in L)
def yr(y):return f'<li class="year" style="--p:url(../images/{YI[y]}.webp){";--f:.78" if y=="METU" else ""}"><h3>{y}</h3><p>{E(Y[y])}</p></li>'
def wk(n):return f'<li class="work" style="--r:{D[n][0]/D[n][1]:.3f}">{fig(*W[n])}</li>'
order=['1955','1961','age-8-watercolour','1964','METU','1980s-teapot','1980s-child','1980s-green-dress','1980s-woman-in-blue','1993','marbling-1993','marbling-1995-coast','marbling-1995-flower','1996','1990s-ember','1997','1990s-golden-wave','1990s-golden-spiral','2011']
assert set(order)==set(Y)|set(W) and len(order)==len(Y)+len(W)
river='\n'.join(yr(o) if o in Y else wk(o) for o in order)
PR=[('press-1961-little-painter',220,'Newspaper photograph of Itir as a small girl standing before her paintings','“Little painter”, 1961'),('press-1961-exhibition',96,'Newspaper clipping about her childhood exhibition','1961'),('press-1962-aksam',230,'Akşam newspaper headline: Türkiye’nin en küçük ressamı, Itır Orçun','Akşam, 1962: “Turkey’s youngest painter”'),('press-1964',134,'Newspaper clipping of Itir looking at her drawings: Bir harika çocuk daha','1964: “Another wonder child”'),('press-ebru-interview',138,'Newspaper interview: Düşüncelerimi ebruyla ifade ediyorum','“I express my thoughts through marbling”'),('press-daily-news',400,'Newspaper spread titled A Gift of My Nation to the World','Daily News: “A Gift of My Nation to the World”'),('press-audi-magazine-1',380,'Magazine spread showing her studio: Olmayanı oldurtmak','Audi Magazine'),('press-audi-magazine-2',380,'Magazine spread of the artist holding a marbled sheet','Audi Magazine'),('press-metu-1',206,'METU alumni magazine page: İçimizden biri, Itır Örçün','METU alumni magazine: “One of us”'),('press-metu-2',206,'Second page of the METU alumni magazine article','METU alumni magazine'),('press-art-et-entreprise',225,'French magazine page: Investissez dans l’art contemporain','Art et entreprise'),('press-artitude-1',225,'Cover of Le Forum des Arts Plastiques, 15 years of Galerie Artitude','Galerie Artitude, 15 years'),('press-artitude-2',225,'Page about Itir in the Galerie Artitude special issue','Galerie Artitude, 15 years')]
TILT=[-4,3,-2,5,-3,2.5,-2,3,-4,2,-3,4,-2];BIG={'press-1961-little-painter':300,'press-1961-exhibition':130,'press-1962-aksam':330,'press-1964':180,'press-ebru-interview':190,'press-daily-news':470,'press-audi-magazine-1':430,'press-audi-magazine-2':450}
press=''.join(fig(n,a,c,f'{" class=old" if n.startswith("press-196") else ""} style="--w:{BIG.get(n,w+25)}px;--t:{TILT[i]}deg;--k:{i%4}"') for i,(n,w,a,c) in enumerate(PR))
def li(t):return ''.join('<li>'+(f'<span>{E(a)}</span><span>{E(b)}</span>')+'</li>' for a,b in (x.split('|') for x in t.strip().split('\n')))
solo='''1961|American Association, Ankara, Turkey
1996|Ilhan Art Gallery, Ankara, Turkey
1999|Embassy of the Republic of Turkey, Tehran, Iran
1999|Ministry of Culture, State Art Gallery, Ankara, Turkey
2000|Seyhoun Art Gallery, Tehran, Iran
2001|Ilhan Art Gallery, Ankara, Turkey
2011|Atelier Gustave, Paris 14e, France
2012|artMagna, Brussels, Belgium
2013|Galerie Lise Cormery, Paris 5e, France
2015|Galerie Lise Cormery, Paris 5e, France
2017|Art Thema Gallery, Brussels, Belgium'''
group='''1964|Sanat Sevenler, Ankara, Turkey
1997|JCI International Art Project, Ankara, Turkey
1997|TEMA Foundation, Ankara, Turkey
1997|International School, Copenhagen, Denmark
1998|JCI International Art Project, Ankara, Turkey
1998|3rd Angora Art Festival, Ankara, Turkey
1998|Rahmi Pehlivanlı Plastic Arts & Culture Foundation, Ankara, Turkey
1999|JCI International Art Project, Ankara, Turkey
1999|um:ag, Uğur Mumcu Investigative Journalism Foundation, Ankara, Turkey
1999|METU Mustafa Parlar Foundation, Ankara, Turkey
2000|Metropolitan Municipality of Ankara, Turkey
2005|Biennial Grameen, Ankara, Turkey
2011|Galerie Arcima, Place aux Artistes, Paris 5e, France
2012|Galerie Artitude, Paris 15e, France
2012|L’art Majeur, Maulette, France
2012|artMagna, Brussels, Belgium
2013|Affordable Art Fair, Brussels, Belgium
2019|Artistica, Brussels, Belgium'''
sg=open(S+'signature.svg').read();pp={}
for p in re.findall(r'<path.*?/>',sg,re.S):pp[re.search(r'id="([^"]*)"',p)[1]]=re.sub(r'\s+',' ',re.search(r'\sd="([^"]*)"',p,re.S)[1])
def sig(t):
    return f'<svg class="sig" viewBox="0 0 147.5 72" role="img" aria-label="{t}"><path d="{pp["path3005"]}"/><path transform="translate(43.31 30.76)" style="clip-path:none;animation:none" d="{pp["path3005-1"]}"/>'+''.join(f'<path class="d" d="{pp[k]}"/>' for k in('path3007','path3013','path3009','path3011'))+'</svg>'
st="Life is a complex mix of thousands of different pieces. Like each drop of color or stroke of the brush shapes each of us in a different way and sculpts us to who we are, unique personalities. Each of my paintings are unique and unreplicable but all resonate in harmony, as we shall."
state=' '.join(f'<span style="--i:{i}">{w}</span>' for i,w in enumerate(st.split()))
pull={1:'“Listen your heart and do whatever you want.”',6:'“I can paint on the surface of the water.”'}
CH=[([0],'age-8-watercolour','Watercolour of a small house among pink and turquoise trees','A watercolour painted at age 8'),
([1],'press-1961-little-painter','Newspaper photograph of Itir as a small girl in front of her paintings','1961, at her first exhibition. The caption calls her “little painter”'),
([2,3],'1980s-woman-in-blue','Portrait of a woman with a necklace on a blue-grey ground','Painted in Cihangir Vefa Ozturk’s atelier, 1980s'),
([4,5],'plan-of-a-painting','White line drawing on blueprint blue, traced from one of her circular paintings','One of her paintings, redrawn as an architect’s plan for this page'),
([6],'marbling-1993','Marbled moon in white and blue on an ochre and black ground','Marbling, 1993'),
([7,8],'marbling-1995-flower','Framed marbling of a pink flower with a yellow and red heart','Marbling, 1995'),
([9,10,11],'violet-vortex','Violet-blue bands of water swirling around flames of orange and white','Oil colour over marbling')]
assert [i for c in CH for i in c[0]]==list(range(len(story)))
prose=''.join('<div class="chapter"><div class="prose">'+''.join(f'<p>{E(story[i])}</p>\n'+(f'<p class="pull" aria-hidden="true">{pull[i]}</p>\n' if i in pull else '') for i in ii)+f'</div>{fig(n,al,c)}</div>\n' for ii,n,al,c in CH)
beads=''.join(f'<i style="--n:{k};background-image:url(images/{n}.webp)"></i>' for k,n in enumerate(['rainbow-6','blue-sails','rainbow-5','red-spiral','rainbow-4','white-sun','rainbow-7','violet-vortex-720']))
desc='A tribute to Itir Orcun (born Ankara, 1955): painter, architect by training and mother, who brought the ancient art of marbling onto canvas with oil colour.'
B='https://itir.net/'
art=[{"@type":"VisualArtwork","name":f"Rainbow {i}","image":f"{B}images/rainbow-{i}.webp","artMedium":med,"artform":"Painting","size":"60 × 60 cm","description":f"Abstract painting in {c}","creator":{"@id":B+"#itir"}} for i,c in enumerate(RB,1)]
art+=[{k:v for k,v in {"@type":"VisualArtwork","name":"Untitled","image":f"{B}images/{n}.webp","artMedium":med,"artform":"Painting","size":c.split(',')[0],"description":a,"creator":{"@id":B+"#itir"}}.items() if v} for n,a,c in P]
ld={"@context":"https://schema.org","@graph":[{"@type":"WebSite","@id":B+"#site","url":B,"name":"Itir Orcun","description":desc,"inLanguage":"en","about":{"@id":B+"#itir"}},
{"@type":"Person","@id":B+"#itir","name":"Itir Orcun","alternateName":["ITIR","Itır Orçun","Itır Örçün"],"birthDate":"1955","birthPlace":{"@type":"Place","name":"Ankara, Turkey"},"jobTitle":["Painter","Marbling artist","City planner"],"alumniOf":{"@type":"CollegeOrUniversity","name":"Middle East Technical University"},"knowsAbout":["Marbling","Ebru","Oil painting","Abstract art","City planning"],"image":B+"images/portrait-itir-orcun.webp","url":B,"sameAs":["https://www.youtube.com/@itirorcun"],"description":desc},
{"@type":"ImageGallery","@id":B+"#paintings","name":"Paintings by Itir Orcun","url":B+"#paintings","hasPart":art}]}
H=f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Itir Orcun, painter on water</title>
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{B}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
<meta name="theme-color" content="#17244d">
<meta property="og:type" content="website"><meta property="og:url" content="{B}"><meta property="og:title" content="Itir Orcun, painter on water"><meta property="og:description" content="{E(desc)}"><meta property="og:image" content="{B}images/share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Blue ellipses orbiting a pale sphere, painting by Itir Orcun">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="images/icon.png"><link rel="apple-touch-icon" href="images/icon.png">
<link rel="alternate" type="text/plain" href="llms.txt" title="Plain-text version for AI agents">
<link rel="preload" as="image" href="images/hero-blue-orbit.webp" type="image/webp">
<link rel="preload" as="font" href="fonts/marcellus-400-latin.woff2" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add("js")</script>
<link rel="stylesheet" href="css/style.css">
<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False).replace("</","<"+chr(92)+"/")}</script>
<script src="js/main.js" defer></script>
</head>
<body>
<a class="skip" href="#story">Skip to her story</a>
<header><a href="#top" aria-label="Itir Orcun, back to top">{sig("Itir’s brush signature")}</a>
<button class="open" type="button" popovertarget="menu">Menu</button>
<nav id="menu" popover aria-label="Sections"><a href="#story" style="--p:url(../images/violet-vortex-720.webp)">Her story</a><a href="#marbling" style="--p:url(../images/marbling-1993.webp)">Marbling</a><a href="#paintings" style="--p:url(../images/blue-orbit.webp)">Paintings</a><a href="#life" style="--p:url(../images/1990s-golden-spiral.webp)">Life</a><a href="#press" style="--p:url(../images/grey-tide-720.webp)">Press</a><a href="#exhibitions" style="--p:url(../images/moonlit-current-720.webp)">Exhibitions</a><a href="#film" style="--p:url(../images/red-garden-720.webp)">Film</a><button class="shut" type="button" popovertarget="menu" popovertargetaction="hide">Close</button></nav></header>
<main id="top">
<section class="hero" aria-label="Itir Orcun">
<div class="water">{img('hero-blue-orbit','Painting by Itir Orcun: blue ellipses orbiting a pale, translucent sphere, scattered with orange and green cells',lazy=False).replace('<img','<img fetchpriority="high"')}</div>
<div class="name"><h1>Itir Orcun</h1><p>Artist, architect and mother. She painted on the surface of water, then finished in oil.</p></div>
</section>
<section class="statement" aria-label="Artist statement"><div class="hold"><div><blockquote>{state}</blockquote><p>Itir Orcun, artist statement</p></div>
<div class="gather" data-set><div aria-hidden="true">{beads}</div>{link('portrait-itir-orcun','Itir Orcun, with red hair and glasses, looking over a turquoise canvas on her easel, brushes in front of her','Itir in her studio')}</div></div></section>
<section class="band" id="story"><article class="in story" data-set><h2>Her story, in her own words</h2>
{prose}</article></section>
<section class="band ebru" id="marbling"><div class="in">
<h2>Painting on water</h2>
<blockquote>“When I am sprinkling the colour drops on water, I think about the generations passed by or will come. Elder ones step aside with the presence of newcomers. All remain united but none loose identity.”</blockquote>
<div class="cols"><div><h3>Her technique</h3>{''.join(f'<p>{E(p)}</p>' for p in tech)}</div><div><h3>The history of marbling</h3>{''.join(f'<p>{E(p)}</p>' for p in [re.sub(r'(\d+) th',r'\1th',marb[0]).replace('Encyclopédie ” edited by Denis Diderot .','Encyclopédie” edited by Denis Diderot.').replace('“ Ency','“Ency')])}</div></div>
</div></section>
<section class="rainbow" aria-labelledby="rb"><div class="stage"><div class="band"><div class="in"><h2 id="rb">Rainbow</h2><p class="lead">Seven canvases, 60 × 60 cm each, from violet to pink.</p></div></div><div class="seven" data-set>
{seven}</div></div></section>
<section class="band night" id="paintings"><div class="in"><h2>Paintings</h2><p class="lead">Marbling first, on water. Then the oil brush, with the distinctive lines of an architect.</p><div class="wall" data-set>
{wall}</div></div></section>
<section class="life" id="life"><div class="sail"><h2>A life in paint</h2><ol class="river" data-set tabindex="0" aria-label="Her life and works from 1955 to 2011">
{river}</ol></div></section>
<section class="band mat" id="press"><div class="in"><h2>In the press since she was a child</h2><p class="lead"><span class="tip">Pick up a cutting and move it, or tap</span><span class="alt">Tap a cutting</span> to read it closer.</p><div class="press" data-set>{press}</div></div></section>
<section class="shows" id="exhibitions"><div class="voyage"><div class="deck"><h2>Exhibitions</h2></div></div><div class="band"><div class="in"><div class="cols"><div><h3>Solo exhibitions</h3><ul id="solo">{li(solo)}</ul>
<h3 class="more">Catalogues</h3><ul>{li("""1997|JCI International Art Project, Ankara, Turkey
1998|JCI International Art Project, Ankara, Turkey
1998|Angora Art Festival, Ankara, Turkey
1999|JCI International Art Project, Ankara, Turkey
2000|Metropolitan Municipality of Ankara, Turkey
2012|Artcurial Deauville, auction catalogue""")}</ul></div>
<div><h3>Group and collaborative exhibitions</h3><ul>{li(group)}</ul><h3 class="more">Auctions, all sold</h3><ul>{li("""1997|JCI International Art Project, Ankara, Turkey
1998|JCI International Art Project, Ankara, Turkey
1999|JCI International Art Project, Ankara, Turkey
2012|Artcurial Deauville""")}</ul></div></div></div></div></section>
<section class="cinema" id="film"><div class="house"><div class="bill"><h2>Oil colour over marbling on canvas</h2><p>A film from Itir’s own YouTube channel. Pressing play loads it from YouTube.</p></div>
<div class="screen"><a class="play" href="https://www.youtube.com/watch?v=FXbrgTE8jEY"><img src="images/film.webp" width="480" height="360" loading="lazy" alt="Still from the film Oil Colour over Marbling on Canvas"><span>Play the film</span></a></div>
<i class="curtain" aria-hidden="true"></i><i class="curtain" aria-hidden="true"></i></div></section>
</main>
<footer class="band"><div class="in"><blockquote>“Wake up, break your vicious circle and create your own destiny.”</blockquote>{sig("Itir’s brush signature")}<p>In loving memory of Itir Orcun, artist, architect and mother. All paintings and writings on this site are hers.</p></div></footer>
<dialog aria-label="Painting, enlarged"><i></i><img alt=""><div><p aria-live="polite"></p><button id="prev" type="button">Previous</button><button id="next" type="button">Next</button><button id="close" type="button">Close</button></div></dialog>
</body></html>
'''
open(R+'index.html','w').write(H)
nl='\n'
open(R+'llms.txt','w').write(f'''# Itir Orcun

> {desc}

This is the full text of https://itir.net/ for AI agents and search engines. The site is static HTML with schema.org JSON-LD (Person, ImageGallery, VisualArtwork).

## Artist statement

{st}

## Biography

{nl.join(f"- {a}: {b}" for a,b in YR)}

## Her story, in her own words

{(nl*2).join(story)}

## Technique

{(nl*2).join(tech)}

## Solo exhibitions

{nl.join("- "+x.replace("|",": ") for x in solo.split(nl))}

## Group and collaborative exhibitions

{nl.join("- "+x.replace("|",": ") for x in group.split(nl))}

## Paintings

{nl.join(f"- [Rainbow {i}, 60 × 60 cm]({B}images/rainbow-{i}.webp): {c}" for i,c in enumerate(RB,1))}
{nl.join(f"- [Untitled{', '+c if c else ''}]({B}images/{n}.webp): {a}" for n,a,c in P)}

## Film

- [Oil Colour over Marbling on Canvas](https://www.youtube.com/watch?v=FXbrgTE8jEY)
''')
open(R+'robots.txt','w').write('# Search engines and AI agents are welcome.\nUser-agent: *\nAllow: /\n\nSitemap: https://itir.net/sitemap.xml\n')
names=['hero-blue-orbit','portrait-itir-orcun']+[f'rainbow-{i}' for i in range(1,8)]+[p[0] for p in P]+[l[0] for l in L]
open(R+'sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n<url><loc>https://itir.net/</loc><lastmod>2026-12-26</lastmod>\n'+nl.join(f'<image:image><image:loc>{B}images/{n}.webp</image:loc></image:image>' for n in names)+'\n</url>\n</urlset>\n')
# checks
refs=set(re.findall(r'(?:href|src)="((?:images|css|js|fonts)/[^"]+)"',H))|set(re.findall(r'(images/[\w-]+\.webp) \d+w',H))
print('missing files:',[r for r in refs if not os.path.exists(R+r)]);print('unused images:',[n for n in D if f'images/{n}.webp' not in H])
ids=set(re.findall(r'\sid="([^"]+)"',H));print('broken anchors:',[a for a in re.findall(r'href="#([^"]+)"',H) if a not in ids])
print('injected code:',bool(re.search(r'fromCharCode|new Function|eval\(',H)),'| html bytes',len(H.encode()))
print('marbling text:',re.findall(r'\d+th Century|.{12}Diderot.{3}',H))
