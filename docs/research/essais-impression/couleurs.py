"""sRGB -> CMJN -> Lab en flottant, avec lcms2 (ctypes). Hors gamut = aller-retour colorimetrique relatif
sans compensation du point noir, dE2000 calcule par cmsCIE2000DeltaE ; seuil 2."""
import ctypes as T, ctypes.util
l=T.CDLL(ctypes.util.find_library('lcms2')); V=T.c_void_p; D=T.c_double
for f in 'cmsOpenProfileFromFile cmsCreate_sRGBProfile cmsCreateLab4Profile cmsCreateTransform'.split(): getattr(l,f).restype=V
l.cmsCreateLab4Profile.argtypes=[V]; l.cmsOpenProfileFromFile.argtypes=[T.c_char_p,T.c_char_p]
l.cmsCreateTransform.argtypes=[V,T.c_uint32,V,T.c_uint32,T.c_uint32,T.c_uint32]
l.cmsDoTransform.argtypes=[V,V,V,T.c_uint32]
l.cmsCIE2000DeltaE.argtypes=[V,V,D,D,D]; l.cmsCIE2000DeltaE.restype=D
l.cmsGetProfileInfoASCII.argtypes=[V,T.c_int,T.c_char_p,T.c_char_p,T.c_char_p,T.c_uint32]
dbl=lambda cs,n:(1<<22)|(cs<<16)|(n<<3)
RGB,CMYK,LAB=dbl(4,3),dbl(6,4),dbl(10,3)
def tr(a,fa,b,fb,intent,fl=0): 
    t=l.cmsCreateTransform(a,fa,b,fb,intent,fl|0x0040); assert t
    def go(v,n):
        i=(D*len(v))(*v); o=(D*n)(); l.cmsDoTransform(t,i,o,1); return list(o)
    return go
s=l.cmsCreate_sRGBProfile(); lab=l.cmsCreateLab4Profile(None)
cols=['#0B6D14','#0E8C19','#12B515','#1ED45A','#FFCB00','#FF1515','#1C2A1E']
for n in ['FOGRA39L_coated','FOGRA47L_uncoated']:
    p=l.cmsOpenProfileFromFile(f'/usr/share/color/icc/colord/{n}.icc'.encode(),b'r')
    b=T.create_string_buffer(200); l.cmsGetProfileInfoASCII(p,0,b'en',b'US',b,200); print('\n#',n+'.icc','|',b.value.decode())
    toLab=tr(s,RGB,lab,LAB,1); cl=tr(p,CMYK,lab,LAB,1); clA=tr(p,CMYK,s,RGB,1)
    for nom,intent,bpc in [('colorimetrique relatif',1,0),('relatif + point noir',1,0x2000),('perceptuel',0,0)]:
        t=tr(s,RGB,p,CMYK,intent,bpc); print('  --',nom)
        for c in cols:
            v=[int(c[i:i+2],16)/255 for i in(1,3,5)]; k=t(v,4); k=[min(100,max(0,x)) for x in k]
            A,B=toLab(v,3),cl(k,3); de=l.cmsCIE2000DeltaE((D*3)(*A),(D*3)(*B),1,1,1)
            r=[round(255*min(1,max(0,x))) for x in clA(k,3)]
            print(f"    {c} CMJN {' '.join('%3.0f'%x for x in k)} (encre {sum(k):.0f} %) Lab {A[0]:.0f},{A[1]:.0f},{A[2]:.0f} -> {B[0]:.0f},{B[1]:.0f},{B[2]:.0f} ~#{r[0]:02X}{r[1]:02X}{r[2]:02X} dE00 {de:.1f}"+(('  HORS GAMUT' if de>2 else '  dedans') if nom=='colorimetrique relatif' else ''))
