import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
root = sys.argv[1]; src = sys.argv[2]
PAPER=(240,230,216); INK=(15,70,80); CORAL=(240,140,110); INKSOFT=(47,92,100)
FR=f'{root}/assets/fonts/fraunces.woff2'; IS=f'{root}/assets/fonts/instrument-sans.woff2'
def fr(size, wght=420, opsz=72):
    f=ImageFont.truetype(FR,size); f.set_variation_by_axes([opsz,wght]); return f
def ins(size, wght=500):
    f=ImageFont.truetype(IS,size)
    try: f.set_variation_by_axes([wght,100])
    except Exception: pass
    return f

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

# OG images 1200x630: text on paper left, Camilla's portrait right
photo=Image.open(src).convert('RGB')
pw,ph=470,630
r=max(pw/photo.width, ph/photo.height)
p=photo.resize((int(photo.width*r)+1,int(photo.height*r)+1),Image.LANCZOS)
top=int((p.height-ph)*0.18); left=(p.width-pw)//2
p=p.crop((left,top,left+pw,top+ph))
pages={
 'home':('Play Therapy & Psychotherapy','Play is the language of childhood.'),
 'play-therapy':('Services','Play Therapy'),
 'children':('Ages 6–8','Children'),
 'preteens-teens':('Ages 9–17','Preteens & Teens'),
 'young-adults-adults':('Ages 18+','Young Adults & Adults'),
 'my-approach':('My Approach','Therapy designed around the individual.'),
 'parent-consultation':('Services','Parent Consultation & Guidance'),
 'about-me':('Meet your therapist',"Hi, I'm Camilla."),
 'contact':('Contact','Every meaningful connection begins somewhere.'),
 'crisis-resources':('Mental Health Resources','Support is available.'),
}
small=logo(2)
def wrap(d,text,font,maxw):
    words=text.split(); lines=[]; cur=''
    for w in words:
        t=(cur+' '+w).strip()
        if d.textlength(t,font=font)<=maxw: cur=t
        else: lines.append(cur); cur=w
    lines.append(cur); return lines
for key,(eye,title) in pages.items():
    im=Image.new('RGB',(1200,630),PAPER); d=ImageDraw.Draw(im)
    # soft coral glow
    glow=Image.new('L',(1200,630),0); gd=ImageDraw.Draw(glow); gd.ellipse((380,-420,1180,260),fill=90)
    glow=glow.filter(ImageFilter.GaussianBlur(120)); im.paste(Image.new('RGB',(1200,630),CORAL),(0,0),glow)
    im.paste(p,(1200-pw,0))
    im.paste(small,(64,60),small)
    maxw=600
    size=74 if len(title)<22 else 58
    f=fr(size,350,144)
    lines=wrap(d,title,f,maxw)
    while len(lines)>3: size-=6; f=fr(size,350,144); lines=wrap(d,title,f,maxw)
    lh=int(size*1.08); y=630-112-lh*len(lines)+int(size*.25)
    fe=ins(22,500)
    d.line((64,y-44,92,y-44),fill=INKSOFT,width=2)
    d.text((104,y-44),eye.upper(),font=fe,fill=INKSOFT,anchor='lm')
    for i,l in enumerate(lines): d.text((64,y+i*lh),l,font=f,fill=INK,anchor='la')
    d.text((64,630-40),'Camilla Rangel Moreira · Registered Psychotherapist',font=ins(20,400),fill=INKSOFT,anchor='ls')
    im.save(f'{root}/assets/og/{key}.jpg',quality=86,optimize=True,progressive=True)
print('ok')
