# Croquis provisoires de l'Agent (poses). À remplacer par des dessins de l'illustratrice.
import re
L=open('img/croquis-loupe.svg').read();D=open('img/croquis-dos.svg').read()
A=' fill="none" stroke="#141414" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">'
# tête de profil (mêmes tracés que la loupe)
i=L.index('<path d="M176 180c');j=L.index('<path d="M168 188c');tete='<g fill="#fff" stroke="none"><circle cx="212" cy="116" r="70"/><path d="M168 140h92v32l-20 10h-72z"/></g>'+L[i:j]
bot=lambda x,y:f'<g transform="translate({x} {y})"><path fill="#141414" d="M0 0h46v28c14 4 28 10 26 20-20 6-44 6-68 2-6-2-6-10-4-18Z"/><path stroke="#fff" stroke-width="4" d="M10 12h24"/></g>'
def w(n,vb,c):open(f'img/croquis-{n}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"{A}{c}</svg>')
w('assis','110 0 250 450','<path fill="#fff" stroke="none" d="M176 186h44l10 92 4 40-82-4z"/><path d="M176 186C150 220 146 270 152 312"/><path fill="#fff" d="M152 312h118c22 0 30 8 30 28v46h-48v-32H176"/><path d="M176 186c14 10 30 10 44-2 14 30 16 70 10 92"/><path d="M206 312h46M252 354v-6"/><path d="M212 214c14 34 34 58 64 82M276 296c10-2 16 4 16 14"/><path d="M168 214c-22 30-34 60-38 96M130 310c-6 4-10 4-14 4"/>'+tete+bot(250,384))
w('couche','-150 0 470 300','<path fill="#fff" d="M176 184C110 176 10 200-60 236c-10 20-8 44 0 58H196c16-30 30-70 32-108Z"/><path fill="#fff" d="M204 294c4-34 16-70 34-92M238 202c8-10 6-20-2-26M204 294h52c6-30 8-60 4-90"/><path fill="#fff" d="M-60 236c-22-10-38-44-42-84h44c4 30 14 56 30 70"/><path d="M-60 294h256M-28 224c-14-12-24-36-26-72"/><g transform="translate(-106 158) rotate(180 23 0)">'+'<path fill="#141414" d="M0 0h50v28c14 4 28 10 26 20-20 6-44 6-72 2-6-2-6-10-4-18Z"/><path stroke="#fff" stroke-width="4" d="M10 12h24"/></g>'+tete)
# porteur : de dos, deux bras levés autour d'un manche
c=D[D.index('<g class="fond"'):D.index('</svg>')]
c=re.sub(r'<path d="M194 204c24.*?/>','',c);c=re.sub(r'<path d="M116 206c.*?/>','<path d="M120 204C76 170 52 110 62 40 66 0 100-34 140-44M190 204c44-34 68-94 58-164C244 0 210-34 170-44"/>',c)
c=c.replace('<path d="M118 205L70 276 116 296ZM80 100h140v60H90Z"/>','<path d="M90 100h116v44H94Z"/>')
w('porteur','40 -70 230 565',c+'<path stroke-width="16" d="M138-46h34M138-26h34"/>')
