import sys
from PIL import Image, ImageDraw, ImageFont
# Usage: python tools/gen_images.py .  (share images: tools/gen_og.mjs)
root = sys.argv[1]
PAPER=(240,230,216); INK=(15,70,80); CORAL=(240,140,110); INKSOFT=(47,92,100)
FR=f'{root}/assets/fonts/fraunces.woff2'
def fr(size, wght=420, opsz=72):
    f=ImageFont.truetype(FR,size); f.set_variation_by_axes([opsz,wght]); return f

# Logo (name in three lines in a coral box)
def logo(scale=4):
    f=fr(24*scale,450,72); lines=['Camilla','Rangel','Moreira']
    lh=int(24*scale*.98); w=max(f.getlength(l) for l in lines)
    px,pt,pb=int(.6*24*scale),int(.5*24*scale),int(.58*24*scale)
    W=int(w+2*px); H=int(pt+lh*3+pb)
    im=Image.new('RGBA',(W,H),CORAL+(255,)); d=ImageDraw.Draw(im)
    for i,l in enumerate(lines): d.text((px,pt+i*lh),l,font=f,fill=INK,anchor='la')
    return im
lg=logo(4); lg.save(f'{root}/assets/icons/logo.png'); print('logo',lg.size)

# Favicons: coral square, "C" monogram in Fraunces
def icon(n, pad_round=True):
    S=n*4; im=Image.new('RGBA',(S,S),CORAL+(255,)); d=ImageDraw.Draw(im)
    f=fr(int(S*.78),460,144)
    d.text((S/2,S*.53),'C',font=f,fill=INK,anchor='mm')
    return im.resize((n,n),Image.LANCZOS)
icon(32).save(f'{root}/assets/icons/favicon-32.png')
icon(192).save(f'{root}/assets/icons/favicon-192.png')
icon(180).convert('RGB').save(f'{root}/assets/icons/apple-touch-icon.png')
icon(48).save(f'{root}/static/favicon.ico', sizes=[(16,16),(32,32),(48,48)])

print('ok')
