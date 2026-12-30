# PROTOTYPE jetable. Reprend les Modèles et leur pose trois dosages de la nouvelle palette. Lancer : python3 construire.py
import re,base64,pathlib,urllib.parse
Q=pathlib.Path(__file__).parent;R=Q.parent.parent
PAGES=dict(accueil='Accueil',programme='Programme',balade='Une balade',reservation='Réserver',confirmation='Confirmation',**{'mes-reservations':'Mes réservations','espace-guide-reservations':'Espace guide'})
NIV=['calme','colline','paysage']
uri=lambda s:"url(\"data:image/svg+xml,"+urllib.parse.quote(s)+"\")"
vague=lambda d:uri(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 80" preserveAspectRatio="none"><path d="{d}"/></svg>')
G=vague('M0 50C180 5 380 10 600 36S1010 66 1200 22V81H0Z');P1=vague('M0 48C220 0 420 60 690 34S1070 8 1200 36V81H0Z');P2=vague('M0 24C250 70 470 12 730 36S1100 66 1200 40V81H0Z')
base=""":root{--couleur-vert:#0E5E3E;--couleur-encre:#14261C;--couleur-ovale:#0E4B33;--couleur-ticket:#F7DFA8;--couleur-fond:#EDF6F0;--couleur-filet:#D3E3D8;--champ:#5BBA84;--sur:#0A1F14;--nuit:#0E4B33;--vanille:#F7DFA8}
.bel-page{min-height:0}.bel-pied,.bel-menu{background:var(--nuit)}.bel-page>main{overflow-x:clip}
"""
colline=f"""
.bel-ouverture,.proto-tete{{position:relative;isolation:isolate;padding-bottom:44px;margin-bottom:var(--espace-24)}}
.bel-ouverture::before,.proto-tete::before{{content:"";position:absolute;z-index:-2;inset:0 -100vw;background:var(--champ)}}
.bel-ouverture::after,.proto-tete::after{{content:"";position:absolute;z-index:-1;bottom:-1px;height:58px;left:50%;width:100vw;translate:-50%;background:var(--couleur-fond);mask:{G} center/100% 100% no-repeat}}
.bel-ouverture .bel-titre,.proto-tete .bel-titre,.bel-ouverture p,.proto-tete p,.bel-ouverture .bel-lien,.proto-tete .bel-lien{{color:var(--sur)}}
.bel-ouverture .bel-scene{{margin-bottom:-22px}}.bel-ouverture .bel-bouton{{box-shadow:4px 4px 0 var(--nuit)}}
.proto-tete{{padding-top:0;margin-bottom:var(--espace-32)}}.proto-haut{{position:relative;isolation:isolate}}.proto-haut::before{{content:"";position:absolute;z-index:-1;inset:-16px -100vw 0;background:var(--champ)}}.proto-haut a{{color:var(--sur)!important}}
"""
paysage=f"""
.cartes{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:var(--espace-24)}}
.carte{{--f:var(--nuit);--t:#fff;--v:{P1};position:relative;display:grid;grid-row:span 5;grid-template-rows:subgrid;gap:0;padding:0 20px 18px;border-radius:var(--coin-bloc);overflow:hidden;background:var(--f);color:var(--t)}}
.carte:nth-child(4n+2){{--f:var(--vanille);--t:var(--encre);--v:{P2}}}.carte:nth-child(4n+3){{--f:var(--champ);--t:var(--sur)}}.carte:nth-child(4n+4){{--f:var(--vanille);--t:var(--encre)}}
.carte>img{{width:calc(100% + 40px);max-width:none!important;height:180px;margin:0 -20px;object-fit:cover}}
.carte::before{{content:"";position:absolute;top:139px;left:0;right:0;height:42px;background:var(--f);mask:var(--v) center/100% 100% no-repeat}}
.carte__quand{{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;padding-top:6px;line-height:1.15;font-weight:700}}
.carte__quand b{{font:700 52px/.9 var(--police-titre);font-variant-numeric:lining-nums;letter-spacing:-.02em}}.carte__quand span:last-child{{text-align:right}}.carte__quand strong{{display:block;font-size:var(--texte-20)}}.carte__quand small{{font-size:var(--texte-14);font-weight:400}}
.carte h3{{margin:14px 0 10px;font:700 var(--texte-26)/1.12 var(--police-titre);text-wrap:balance}}.carte h3 a{{color:inherit;text-decoration:none}}.carte h3 a::after{{content:"";position:absolute;inset:0}}.carte:hover h3 a{{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}}.carte h3 a:focus-visible{{outline:none}}.carte h3 a:focus-visible::after{{outline:3px solid currentColor;outline-offset:-6px;border-radius:var(--coin-bloc)}}
.carte__ou{{display:grid;gap:5px;align-content:start;font-size:var(--texte-16);line-height:1.35}}.carte__ou p{{display:grid;grid-template-columns:18px 1fr;gap:8px}}.carte__ou .bel-icone{{margin-top:2px}}.carte__ou a{{position:relative;z-index:1;color:inherit;font-weight:700;text-underline-offset:4px}}
.carte__bas{{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;justify-content:space-between;margin-top:16px;padding-top:14px;border-top:1px solid color-mix(in srgb,currentColor 30%,transparent)}}.carte__bas>b{{font-size:24px;line-height:1.1;white-space:nowrap}}.carte__bas>b small{{font-size:var(--texte-14);font-weight:400}}
.carte__places{{font-size:var(--texte-16)}}.carte__places--peu{{padding:3px 10px;border-radius:8px;background:#fff;color:var(--encre);font-weight:700}}.carte__places--complet{{padding:2px 9px;border:2px solid currentColor;border-radius:8px;font-weight:700}}
"""
def cartes(t):
    ico=lambda n:f'<span class="bel-icone" style="--icone: url(../../assets/icones/{n}.svg)"></span>'
    def carte(m):
        x=m[0];g=lambda r:(re.search(r,x,re.S) or [None,''])[1]
        j,n,mo=re.search(r'__date">(\w+) <b>(\d+)</b> (\w+)',x).groups()
        lien,titre=re.search(r'<h3[^>]*><a href="([^"]*)">(.*?)</a>',x).groups()
        l,h=re.findall(r'<p>(.*?)</p>',x)[:2];lieu,guide=l.split(', avec ');heure,duree=h.split(', pendant ')
        prix=g(r'__prix"><b>dès (.*?)</b>');st=re.sub('<[^>]+>','',g(r'__prix"><b>.*?</b>\s*(<span.*?</span>)'));aussi=g(r'__aussi">Aussi (<a.*?</a>)')
        k='peu' if 'Plus que' in st else 'complet' if 'Complet' in st else ''
        return f'''<li class="carte"><img src="{g(r'src="([^"]*photos/[^"]*)"')}" alt=""><p class="carte__quand"><b>{n}</b><span>{j}<br>{mo}</span><span><strong>{heure}</strong><small>dure {duree}</small></span></p><h3><a href="{lien}">{titre}</a></h3><div class="carte__ou"><p>{ico('map-pin')}<span>{lieu}</span></p><p>{ico('user')}<span>{guide}</span></p>{f"<p>{ico('calendar')}<span>Aussi {aussi}</span></p>" if aussi else ''}</div><div class="carte__bas"><b><small>dès</small> {prix}</b><span class="carte__places{' carte__places--'+k if k else ''}">{st}</span></div></li>'''
    return re.sub(r'<ul class="bel-programme">(.*?)</ul>',lambda u:'<ul class="cartes">'+re.sub(r'<li>.*?</li>',carte,u[1],flags=re.S)+'</ul>',t,flags=re.S)
CSS=dict(calme=base,colline=base+colline,paysage=base+colline+paysage)
def ic(m):
    return 'url(data:image/svg+xml;base64,'+base64.b64encode((R/'assets/icones'/m[1]).read_bytes()).decode()+')'
for p in PAGES:
    src=(R/'modeles'/p/'index.html').read_text()
    if p=='balade':
        src=src.replace('<a class="bel-lien bel-lien--seul bel-retour"','<div class="proto-haut"><a class="bel-lien bel-lien--seul bel-retour"',1).replace('Toutes les balades</a>','Toutes les balades</a></div>',1).replace('<div class="bel-colonnes" style="align-items: flex-end">','<div class="bel-colonnes proto-tete" style="align-items: flex-end">',1)
    for n in NIV:
        t=cartes(src) if n=='paysage' else src
        t=re.sub(r'url\(\.\./\.\./assets/icones/([\w-]+\.svg)\)',ic,t)
        t=re.sub(r'href="(?:\.\./\.\./modeles|\.\.)/([\w-]+)/index\.html"',lambda m:f'href="{n}-{m[1]}.html"' if m[1] in PAGES else 'href="#"',t)
        t=t.replace('../../','../../../')
        if p=='accueil': t=t.replace('../../../assets/photos/cerf.webp','../../img/rouge-gorge.webp')
        t=t.replace('</head>',f'<style>{CSS[n]}</style></head>').replace('</body>',"<script>{const d=()=>parent.postMessage({h:document.querySelector('.bel-espace-guide')?820:document.body.scrollHeight,p:location.pathname.split('/').pop()},'*');addEventListener('load',d);new ResizeObserver(d).observe(document.body)}</script></body>")
        (Q/'pages'/f'{n}-{p}.html').write_text(t)
bt=lambda g,k,l:f'<button data-{g}="{k}">{l}</button>'
(Q/'index.html').write_text('''<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Se repérer, trois dosages</title><style>
@font-face{font-family:Lato;src:url(../img/Lato-Bold.woff2);font-weight:700}@font-face{font-family:Lato;src:url(../img/Lato-Regular.woff2)}
*{box-sizing:border-box}body{margin:0;background:#dfe3e0;color:#1b211d;font:16px/1.4 Lato,Arial,sans-serif}
header{position:sticky;top:0;z-index:2;background:#fff;padding:10px 16px;display:grid;gap:8px;border-bottom:1px solid #c5cbc7}div.r{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
button{min-height:44px;padding:0 14px;border:2px solid #1b211d;border-radius:9px;background:#fff;font:700 15px Lato,Arial;cursor:pointer}button[aria-pressed=true]{background:#1b211d;color:#fff}:focus-visible{outline:3px solid #0E5E3E;outline-offset:2px}.r p{margin:0 0 0 8px;flex:1 1 300px}.s{margin-left:auto}
iframe{display:block;border:0;background:#fff;margin:auto;width:100%;height:900px}.tel iframe{width:390px;max-width:100%;margin:20px auto;box-shadow:0 0 0 1px #b9c0bb}
</style></head><body><header><div class="r">'''+''.join(bt('n',n,l) for n,l in zip(NIV,('Calme','Colline','Paysage')))+'<p id="d"></p>'+bt('t','ordi','Ordinateur')+bt('t','tel','Téléphone')+'</div><div class="r">'+''.join(bt('p',k,l) for k,l in PAGES.items())+'''</div></header><iframe id="f" title="Écran du prototype"></iframe><script>{
const D={calme:'Les nouvelles couleurs, rien d’autre : le vert foncé pour les liens, la vanille pour le ticket.',colline:'Un haut de page vert menthe, fermé par une colline. En dessous, tout reste clair et aligné.',paysage:'La colline, et chaque balade du programme devient un paysage, comme dans la newsletter.'};
const s={n:'colline',p:'accueil',t:'ordi'};const f=document.getElementById('f');
const lire=()=>{const m=location.hash.slice(1).match(/^(calme|colline|paysage)-(.+?)(-tel)?$/);if(m){s.n=m[1];s.p=m[2];s.t=m[3]?'tel':'ordi'}};
const vue=c=>{document.querySelectorAll('button').forEach(b=>{const[k,v]=Object.entries(b.dataset)[0];b.setAttribute('aria-pressed',s[k]===v)});document.getElementById('d').textContent=D[s.n];document.body.className=s.t;history.replaceState(null,'','#'+s.n+'-'+s.p+(s.t==='tel'?'-tel':''));if(c)f.src='pages/'+s.n+'-'+s.p+'.html'};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const[k,v]=Object.entries(b.dataset)[0];s[k]=v;vue(k!=='t')});
addEventListener('message',e=>{if(e.data.h)f.style.height=e.data.h+'px';const m=(e.data.p||'').match(/^(calme|colline|paysage)-(.+)\\.html$/);if(m&&m[2]!==s.p){s.p=m[2];vue()}});
lire();vue(true)}</script></body></html>''')
