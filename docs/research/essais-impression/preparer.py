"""Pose TrimBox et BleedBox sur la page (A3 + 3 mm dans une page de 323 x 446 mm). Noir pur : remplace 'r g b rg' neutre (r=g=b) par 'g g' dans les flux de page d'un PDF de Chrome (Skia),
pour que Ghostscript le rende en noir seul. Refait la table xref. usage : gris.py entree.pdf sortie.pdf"""
import re,sys,zlib
d=open(sys.argv[1],'rb').read(); n=0; out=bytearray(d[:d.index(b'\n',d.index(b'%PDF'))+1]+b'%\xe2\xe3\xcf\xd3\n'); off={}
def gris(s):
    global n
    def r(m):
        global n
        if m[1]==m[2]==m[3]: n+=1; return m[1]+(b' g' if m[4]==b'rg' else b' G')
        return m[0]
    return re.sub(rb'(?<![\d.])([\d.]+) ([\d.]+) ([\d.]+) (rg|RG)\b',r,s)
p=0
for m in iter(lambda: re.compile(rb'(\d+) 0 obj\s').search(d,p),None):
    s=re.compile(rb'stream\r?\n').search(d,m.end()); e=d.index(b'endobj',m.end())
    if s and s.start()<e:
        h=d[m.end():s.start()]; L=int(re.search(rb'/Length (\d+)(?! \d+ R)',h)[1]); raw=d[s.end():s.end()+L]; e=d.index(b'endobj',s.end()+L)
        if b'FlateDecode' in h and not re.search(rb'/Subtype|/FunctionType|/Length1|/Type ?/(?!XObject)|/N ',h):
            t=gris(zlib.decompress(raw)); raw=zlib.compress(t); h=re.sub(rb'/Length \d+',b'/Length %d'%len(raw),h)
        body=h+b'stream\n'+raw+b'\nendstream\n'
    else:
        body=d[m.end():e]
        if re.search(rb'/Type ?/Page\b',body): body=body.replace(b'/MediaBox',b'/TrimBox [36.85 36.85 879.23 1227.23]\n/BleedBox [28.35 28.35 887.73 1235.73]\n/MediaBox',1)
    off[int(m[1])]=len(out); out+=m[1]+b' 0 obj\n'+body+b'endobj\n'; p=e+6
x=len(out); N=max(off)+1; out+=b'xref\n0 %d\n0000000000 65535 f \n'%N
for i in range(1,N): out+=(b'%010d 00000 n \n'%off[i]) if i in off else b'0000000000 65535 f \n'
tr=d[d.rindex(b'trailer'):d.rindex(b'startxref')]
out+=tr+b'startxref\n%d\n%%%%EOF\n'%x; open(sys.argv[2],'wb').write(out); print(n,'couleurs neutres passees en gris')
