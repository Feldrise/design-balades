# Planches de comparaison, à partir des captures.
from PIL import Image,ImageDraw,ImageFont
F=ImageFont.truetype('fonts/Lato-Bold.ttf',26);import sys;deux=len(sys.argv)>1;N=['0. App actuelle','A. La planche','B. Le guichet','C. Le face-à-face'];K=['planche','guichet','face']
def sheet(o,rows,cw):
  W=Image.new('RGB',(4*(cw+24)+24,60+sum(h+24 for h,_ in rows)),'#e9e9e6');d=ImageDraw.Draw(W);y=60
  for i,n in enumerate(N):d.text((24+i*(cw+24),16),n,fill='#111',font=F)
  for h,fs in rows:
    for i,f in enumerate(fs):
      im=Image.open(f).convert('RGB');im=im.resize((cw,int(im.height*cw/im.width)),Image.LANCZOS);W.paste(im.crop((0,0,cw,min(h,im.height))),(24+i*(cw+24),y))
    y+=h+24
  W.save(o,quality=86);print(o,W.size)
if deux:N=['D. Tout vert','E. Cernés','F. La loupe',"G. Le mur d'affiches"];K=['vert','bords','loupe','mur']
g=lambda e,w:[f'captures/{k}-{e}-{w}.jpg' for k in K]
f=lambda e,w:[f'img/actuelle/{e}-{w}.webp']+[f'captures/{k}-{e}-{w}.jpg' for k in K]
if not deux: sheet('captures/_1-accueil-et-balade.jpg',[(560,f('accueil',1440)),(560,f('balade',1440))],620)
if not deux: sheet('captures/_2-affiche.jpg',[(700,['img/actuelle/affiche-1440.webp']+[f'captures/{k}-affiche-990.jpg' for k in K])],495)
if not deux: sheet('captures/_3-reservation-et-guide.jpg',[(420,f('reserver',1440)),(388,f('guide',1440))],620)
if not deux: sheet('captures/_4-mobile-logo-cache.jpg',[(844,['img/actuelle/accueil-390.webp']+[f'x/{k}-accueil-390.jpg' for k in K])],390)
if deux:
  sheet('captures/_5-tour2-accueil-et-balade.jpg',[(560,g('accueil',1440)),(420,g('balade',1440))],620)
  sheet('captures/_6-tour2-affiches.jpg',[(700,g('affiche',990))],495)
  sheet('captures/_7-tour2-mobile.jpg',[(844,g('accueil',390)),(844,g('balade',390))],390)
  sheet('captures/_8-tour2-reservation.jpg',[(420,g('reserver',1440))],620)
