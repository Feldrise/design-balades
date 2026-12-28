#!/bin/sh
# usage : convertir.sh entree.pdf sortie.pdf VERSION(1,3,4) [option gs de plus]
# les boites TrimBox / BleedBox viennent de preparer.py ; Ghostscript les garde
P=/usr/share/color/icc/colord/FOGRA39L_coated.icc
T=$(mktemp); sed -e "s#^/ICCProfile (.*) def#/ICCProfile ($P) def#;s#(Title)#(Essai A3)#;s#/OutputConditionIdentifier (.*)#/OutputConditionIdentifier (FOGRA39)#" /usr/share/ghostscript/10.06.0/lib/PDFX_def.ps > $T
gs -q -dBATCH -dNOPAUSE --permit-file-read=$P -dPDFX=$3 -sDEVICE=pdfwrite -sColorConversionStrategy=CMYK -sOutputICCProfile=$P \
 -dRenderIntent=1 -dBlackPtComp=1 -dEmbedAllFonts=true -dAutoFilterColorImages=false -dColorImageFilter=/DCTEncode -dDownsampleColorImages=false $4 -o "$2" $T "$1"
rm -f $T
