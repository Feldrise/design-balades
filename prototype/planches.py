# Planches de comparaison, à partir des captures.
from PIL import Image,ImageDraw,ImageFont
F=ImageFont.truetype('fonts/Lato-Bold.ttf',26);N=['0. App actuelle','A. La planche','B. Le guichet','C. Le face-à-face'];K=['planche','guichet','face']
def sheet(o,rows,cw):
  W=Image.new('RGB',(4*(cw+24)+24,60+sum(h+24 for h,_ in rows)),'#e9e9e6');d=ImageDraw.Draw(W);y=60
  for i,n in enumerate(N):d.text((24+i*(cw+24),16),n,fill='#111',font=F)
  for h,fs in rows:
    for i,f in enumerate(fs):
      im=Image.open(f).convert('RGB');im=im.resize((cw,int(im.height*cw/im.width)),Image.LANCZOS);W.paste(im.crop((0,0,cw,min(h,im.height))),(24+i*(cw+24),y))
    y+=h+24
  W.save(o,quality=86);print(o,W.size)
f=lambda e,w:[f'img/actuelle/{e}-{w}.webp']+[f'captures/{k}-{e}-{w}.jpg' for k in K]
sheet('captures/_1-accueil-et-balade.jpg',[(560,f('accueil',1440)),(560,f('balade',1440))],620)
sheet('captures/_2-affiche.jpg',[(700,['img/actuelle/affiche-1440.webp']+[f'captures/{k}-affiche-990.jpg' for k in K])],495)
sheet('captures/_3-reservation-et-guide.jpg',[(420,f('reserver',1440)),(388,f('guide',1440))],620)
sheet('captures/_4-mobile-logo-cache.jpg',[(844,['img/actuelle/accueil-390.webp']+[f'x/{k}-accueil-390.jpg' for k in K])],390)
