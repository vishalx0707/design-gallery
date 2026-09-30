"""Twenty individually art-directed posters from credited Pinterest photo sources.

No new image-model generation. Selected layers were processed by the local GRIT Studio engine
with render_grit.cjs; typography, masks, collage, grain, and composition are here.
"""
from __future__ import annotations

import json, math, random
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps, ImageEnhance

ROOT=Path(__file__).resolve().parent
SRC=ROOT/'assets'/'sources'; GRIT=ROOT/'assets'/'grit'; OUT=ROOT/'posters'; OUT.mkdir(exist_ok=True)
FONTROOT=Path(r'C:\dev\designer tool\research\typography\font-library')
FONTS={
 'display':next(FONTROOT.rglob('Anybody-Black.ttf')),
 'sans':next(FONTROOT.rglob('Commissioner-Regular.ttf')),
 'bold':next(FONTROOT.rglob('Commissioner-Bold.ttf')),
 'serif':next(FONTROOT.rglob('Besley-Regular.ttf')),
 'serifbold':next(FONTROOT.rglob('Besley-Bold.ttf')),
 'italic':next(FONTROOT.rglob('Besley-Italic.ttf')),
 'gothic':next(FONTROOT.rglob('GrenzeGotisch-Black.ttf')),
 'mono':next(FONTROOT.rglob('DepartureMono-Regular.otf')),
 'tri':next(FONTROOT.rglob('Trispace-Regular.ttf')),
}
W,H=1200,1600
PAPER='#f2eee2'; INK='#142720'; BLUE='#183f9d'; ACID='#d5f032'; RED='#f5482b'
records=[]
sources=json.loads((ROOT/'sources.json').read_text(encoding='utf8'))
source_lookup={s['name'].split('.')[0]:s for s in sources}

def F(name,size): return ImageFont.truetype(str(FONTS[name]),size)
def source(name,grit=None):
 if grit:
  files=list(GRIT.glob(name+'-'+grit+'.png'))
 else: files=list(SRC.glob(name+'.*'))
 return Image.open(files[0]).convert('RGB')
def canvas(color=PAPER): return Image.new('RGB',(W,H),color)
def crop(im,w,h,focus=(.5,.5)):
 sw,sh=im.size; r=max(w/sw,h/sh); nw,nh=math.ceil(sw*r),math.ceil(sh*r)
 im=im.resize((nw,nh),Image.Resampling.LANCZOS)
 x=int((nw-w)*focus[0]);y=int((nh-h)*focus[1]);return im.crop((x,y,x+w,y+h))
def place(c,im,box,focus=(.5,.5),opacity=1):
 x,y,w,h=box; im=crop(im,w,h,focus)
 if opacity<1: c.paste(Image.blend(c.crop((x,y,x+w,y+h)),im,opacity),(x,y))
 else:c.paste(im,(x,y))
def text(c,s,x,y,size=80,font='sans',fill=INK,anchor=None,stroke=0,stroke_fill=None):
 ImageDraw.Draw(c).text((x,y),s,font=F(font,size),fill=fill,anchor=anchor,stroke_width=stroke,stroke_fill=stroke_fill)
def track(c,s,x,y,size=22,spacing=5,font='mono',fill=INK):
 d=ImageDraw.Draw(c);ft=F(font,size)
 for ch in s:
  d.text((x,y),ch,font=ft,fill=fill);x+=d.textlength(ch,font=ft)+spacing
def rule(c,box,fill=INK,width=2):ImageDraw.Draw(c).line(box,fill=fill,width=width)
def rect(c,box,fill,outline=None,width=1):ImageDraw.Draw(c).rectangle(box,fill=fill,outline=outline,width=width)
def ellipse(c,box,fill=None,outline=None,width=1):ImageDraw.Draw(c).ellipse(box,fill=fill,outline=outline,width=width)
def fitted(c,s,box,font='display',fill=INK,align='left',minsize=24,maxsize=420):
 x,y,w,h=box; sz=maxsize
 while sz>minsize:
  ft=F(font,sz); bb=ImageDraw.Draw(c).textbbox((0,0),s,font=ft)
  if bb[2]-bb[0]<=w and bb[3]-bb[1]<=h:break
  sz-=2
 tw=ImageDraw.Draw(c).textlength(s,font=F(font,sz))
 xx=x+(w-tw)/2 if align=='center' else x+w-tw if align=='right' else x
 text(c,s,xx,y-bb[1],sz,font,fill)
 return sz
def type_image(c,s,box,im,font='display',size=300):
 x,y,w,h=box; mask=Image.new('L',(w,h));d=ImageDraw.Draw(mask);ft=F(font,size)
 bb=d.textbbox((0,0),s,font=ft);tw=bb[2]-bb[0];th=bb[3]-bb[1]
 layer=Image.new('L',(max(1,tw),max(1,th)));ImageDraw.Draw(layer).text((-bb[0],-bb[1]),s,font=ft,fill=255)
 layer=layer.resize((w,h),Image.Resampling.LANCZOS)
 c.paste(crop(im,w,h), (x,y),layer)
def grain(c,amount=10,seed=1):
 rng=np.random.default_rng(seed);a=np.asarray(c).astype(np.int16)
 n=rng.normal(0,amount,(c.height,c.width,1)); a=np.uint8(np.clip(a+n,0,255));return Image.fromarray(a,'RGB')
def lines(c,x,y,arr,size=28,font='mono',fill=INK,leading=1.18):
 for i,s in enumerate(arr):text(c,s,x,y+i*size*leading,size,font,fill)
def save(c,slug,title,source_names,category,copy,method):
 c=grain(c,4,len(records)+11)
 c.save(OUT/(slug+'.webp'),'WEBP',quality=91,method=6)
 records.append(dict(id=len(records)+1,slug=slug,title=title,sources=source_names,category=category,copy=copy,method=method,image='posters/'+slug+'.webp'))
 print(f'{len(records):02d} {slug}')

# 01 / the photograph is a diagonal force; the type refuses to stand still.
c=canvas('#18241a');im=source('horses');place(c,im,(0,315,1200,1130),(.48,.5))
place(c,source('horses','mixed'),(570,535,490,530),(.55,.55),.35)
rect(c,(0,0,1200,315),'#d5ec43');track(c,'FIELD NOTE / 001',70,58,22,4,fill=INK)
fitted(c,'RUN', (40,90,1130,220),fill=INK)
rect(c,(0,1285,1200,1600),'#d5ec43');fitted(c,'TOWARD IT.',(42,1300,1110,168),fill=INK)
lines(c,64,1500,['A life in motion','has no clean edges.'],23,fill=INK)
save(c,'run-toward-it','Run toward it',['horses'],'Movement','A life in motion has no clean edges.','Raw photograph, GRIT mixed-glyph overlay, acid block typography')

# 02 / full-blue weather study with a low, quiet title.
c=canvas('#eee8d8');place(c,source('cloud-soft','halftone'),(0,0,1200,1130),(.5,.43))
text(c,'SOFT',50,70,265,'serifbold','#eff0dc')
text(c,'WEATHER',52,1000,170,'display','#124baf')
rule(c,(58,1280,1142,1280),'#124baf',3)
lines(c,60,1320,['SOME DAYS THE SKY','DOES THE TALKING.'],31,'mono','#124baf',1.35)
track(c,'02 / ON THE WAY THROUGH',61,1510,19,5,fill='#124baf')
save(c,'soft-weather','Soft weather',['cloud-soft'],'Atmosphere','Some days the sky does the talking.','GRIT halftone across the photograph, editorial serif and geometric display')

# 03 / iris framed like a specimen, with crop and print plate in tension.
c=canvas('#eee7d7');im=source('orange-lily');place(c,im,(92,370,1015,1070),(.46,.54))
place(c,source('orange-lily','risograph'),(785,268,315,420),(.52,.38))
rect(c,(785,268,1100,688),None,'#184528',3)
track(c,'SPECIMEN 03 / LILIUM',80,58,24,5,fill='#164833')
fitted(c,'HOLD THE', (65,116,1065,150),'serifbold','#164833')
fitted(c,'LIGHT.', (65,1290,1065,160),'serifbold','#e44d25')
lines(c,84,1480,['Even the brief things','can change the room.'],20,'mono','#164833')
save(c,'hold-the-light','Hold the light',['orange-lily'],'Botanical','Even the brief things can change the room.','Specimen crop, GRIT risograph inset, two-colour letterpress composition')

# 04 / identity through a slit: a face partly withheld.
c=canvas('#112c51');im=source('portrait');place(c,im,(0,0,1200,1600),(.42,.5))
rect(c,(0,0,1200,1600),'#122c55') if False else None
place(c,source('portrait','ascii'),(0,460,1200,370),(.43,.5),.94)
rect(c,(45,80,1155,382),'#e5ede8')
fitted(c,'WHO ARE YOU', (73,100,1050,150),'display','#152a49')
text(c,'becoming?',83,245,92,'italic','#152a49')
rect(c,(65,1342,1138,1520),'#db5136');lines(c,100,1375,['A portrait has more than one tense.','Look again.'],32,'serif','#f8ead6',1.45)
save(c,'becoming','Who are you becoming?',['portrait'],'Identity','A portrait has more than one tense. Look again.','Photographic slit, GRIT ASCII passage, editorial question')

# 05 / portal and geometric type, spare enough to feel like an invitation.
c=canvas('#e7f393');place(c,source('green-portal','crosshatch'),(60,300,1080,1030),(.52,.5))
track(c,'AN OPENING / 05',60,59,21,5,fill='#14251b')
fitted(c,'THERE IS', (40,110,1120,150),'display','#13291c')
fitted(c,'A WAY IN.', (40,1370,1120,145),'display','#13291c')
ellipse(c,(121,361,1079,1255),None,'#d2ea32',4)
save(c,'a-way-in','There is a way in',['green-portal'],'Threshold','There is a way in.','GRIT crosshatch inside a strict oval field; compressed monumental type')

# 06 / photocopy of a lily as a memento; gothic typography with white space.
c=canvas('#f1e5d6');place(c,source('white-lily-red','photocopy'),(30,365,1140,950),(.5,.56))
track(c,'THE FLOWER STUDY / 06',68,58,22,5,fill='#4b1322')
fitted(c,'NOT YET', (50,140,1100,180),'gothic','#4b1322')
fitted(c,'IS STILL ALIVE.',(55,1350,1090,158),'gothic','#4b1322')
rule(c,(62,1540,1138,1540),'#4b1322',2)
save(c,'not-yet','Not yet is still alive',['white-lily-red'],'Patience','Not yet is still alive.','GRIT photocopy, burgundy gothic letterforms, botanical field')

# 07 / awkward bloom, generous space; not another motivational slogan.
c=canvas('#f7e8e6');place(c,source('pink-stem','halftone'),(200,320,800,1150),(.5,.5))
text(c,'give it',78,65,150,'serifbold','#7c1646')
text(c,'room.',72,210,205,'italic','#7c1646')
track(c,'THINGS GROW SIDEWAYS TOO',675,1460,22,2,fill='#7c1646')
rule(c,(76,515,170,515),'#7c1646',2);lines(c,75,550,['07 / A STUDY','IN GIVING SPACE'],19,'mono','#7c1646')
save(c,'give-it-room','Give it room',['pink-stem'],'Growth','Things grow sideways too.','GRIT pink halftone and asymmetrical serif')

# 08 / afterimage, a luminous trace rather than a captioned photograph.
c=canvas('#171226');place(c,source('night-figure'),(0,0,1200,1600),(.49,.5))
place(c,source('night-figure','ghost'),(492,100,390,1220),(.49,.5),.34)
text(c,'AFTER',43,83,190,'display','#d8f437')
text(c,'IMAGE',43,255,188,'display','#d8f437')
rule(c,(59,472,1136,472),'#d8f437',2)
lines(c,70,1350,['Some moments stay lit','after we leave.'],38,'serif','#e8e6ce',1.34)
track(c,'08 / RESIDUAL LIGHT',72,1520,18,4,fill='#e8e6ce')
save(c,'afterimage','Afterimage',['night-figure'],'Memory','Some moments stay lit after we leave.','GRIT ghost echo, acid title and nocturnal photograph')

# 09 / a road poster with repeated moving strips and mechanically spaced copy.
c=canvas('#d9e4f0');im=source('road-car');place(c,im,(0,280,1200,1080),(.51,.52))
for j in range(5):
 y=490+j*102; strip=crop(source('road-car','vhs'),1200,52,(.5,.33+j*.11));c.paste(strip,((j%2)*62-32,y))
fitted(c,'TAKE THE', (53,50,1100,150),'display','#133a89')
rect(c,(0,1320,1200,1600),'#123b8d');fitted(c,'LONG WAY HOME.',(42,1360,1110,146),'display','#dce9e8')
save(c,'long-way-home','Take the long way home',['road-car'],'Transit','Take the long way home.','Photographic displacement strips, GRIT VHS, automotive blue')

# 10 / architecture treated as etched page, not a fantasy render.
c=canvas('#e7e1cf');place(c,source('garden-arch','engraving'),(165,220,870,1130),(.5,.5))
rect(c,(155,211,1045,1361),None,'#254433',2)
text(c,'OTHER',46,43,174,'serifbold','#244731')
text(c,'WORLDS',47,1255,149,'serifbold','#244731')
track(c,'ARE WALKABLE.',63,1473,27,7,fill='#244731')
track(c,'FIELD NOTE 10',739,60,21,4,fill='#244731')
save(c,'other-worlds','Other worlds are walkable',['garden-arch'],'Place','Other worlds are walkable.','GRIT engraving, architectural framing, stately Besley serif')

# 11 / faint flowers like impressions from another printing plate.
c=canvas('#151b17');place(c,source('silver-flowers','dots'),(0,0,1200,1600),(.5,.5))
rect(c,(0,0,1200,480),'#e7e7d5');fitted(c,'EVERYTHING', (42,86,1120,180),'serifbold','#234832')
text(c,'leaves',56,270,160,'italic','#234832')
rect(c,(0,1350,1200,1600),'#dce9bd');fitted(c,'A TRACE.',(45,1380,1110,157),'display','#234832')
save(c,'a-trace','Everything leaves a trace',['silver-flowers'],'Imprint','Everything leaves a trace.','GRIT dot-screen silver florals, two dense typographic panels')

# 12 / wing as a small precise interruption in a deep blue page.
c=canvas('#071329');place(c,source('blue-butterfly','cyanotype'),(185,350,840,1030),(.5,.46))
track(c,'SPECIMEN / 12',71,74,22,6,fill='#d4e3fb')
text(c,'almost',73,130,166,'italic','#e9eff4')
text(c,'elsewhere.',69,1280,140,'serifbold','#d6e5fa')
rule(c,(67,1470,1132,1470),'#e0eaf1',2);track(c,'A SMALL DEPARTURE',75,1500,21,6,fill='#d4e3fb')
save(c,'almost-elsewhere','Almost elsewhere',['blue-butterfly'],'Escape','A small departure.','Cyanotype GRIT rendering, restrained serif and specimen metadata')

# 13 / pink tulips sliced into staggered print columns.
c=canvas('#f3e8de');im=source('pink-tulip')
for i in range(7):
 x=45+i*160;yy=250+(i%3)*43;place(c,im,(x,yy,148,940),(.08+i*.14,.48))
rect(c,(0,0,1200,260),'#e3386a');fitted(c,'CHANGE', (42,45,1110,170),'display','#f8efe5')
rect(c,(0,1290,1200,1600),'#352a82');fitted(c,'SHAPE.',(53,1308,1090,193),'serifbold','#f8ece9')
track(c,'GOOD THINGS DO.',74,1540,17,5,fill='#f8ece9')
save(c,'change-shape','Good things change shape',['pink-tulip'],'Transformation','Good things change shape.','Vertical photographic slits, magenta-violet print panels')

# 14 / abstract photograph becomes a waveform with oversized graphic type.
c=canvas('#061331');place(c,source('blue-abstract'),(0,0,1200,1600),(.5,.5))
fitted(c,'FEEL THE',(48,72,1100,140),'display','#def63c')
fitted(c,'FREQUENCY.',(48,1300,1110,170),'display','#def63c')
for i in range(18):
 x=60+i*62;h=36+abs(math.sin(i*.71))*250;rule(c,(x,800-h/2,x,800+h/2),'#dffa4c',3)
track(c,'14 / SIGNAL STUDY',70,1510,18,5,fill='#edf4d0')
save(c,'feel-the-frequency','Feel the frequency',['blue-abstract'],'Sensation','Feel the frequency.','Abstract Pinterest photograph, coded waveform, acid type')

# 15 / rotate a cloud photo into a horizontal landform and let the line breathe.
c=canvas('#f0eadf');im=source('cloud-tall').rotate(90,expand=True);place(c,im,(0,470,1200,660),(.5,.49))
text(c,'a small pause',65,130,105,'italic','#213d40')
text(c,'in a loud world.',65,255,80,'serif','#213d40')
rule(c,(65,1215,1135,1215),'#213d40',2)
track(c,'15  /  THE SKY BETWEEN THINGS',65,1270,22,4,fill='#213d40')
text(c,'BREATHE',62,1370,95,'display','#213d40')
save(c,'a-small-pause','A small pause',['cloud-tall'],'Stillness','A small pause in a loud world.','Rotated cloud source, expansive margins, intimate italic')

# 16 / speed made visible, copy almost hidden in the moving green bands.
c=canvas('#0b2617');place(c,source('motion-green'),(0,0,1200,1600),(.5,.5))
for i in range(22):rule(c,(0,420+i*42,1200,420+i*42),'#e1f29d',1)
text(c,'let the day',52,86,123,'serifbold','#ebf3d7')
text(c,'pass through.',52,205,126,'italic','#ebf3d7')
rect(c,(47,1375,1153,1523),'#d5e647');fitted(c,'NOT EVERYTHING HAS TO STAY.',(66,1402,1060,86),'bold','#213b20')
save(c,'pass-through','Let the day pass through',['motion-green'],'Time','Not everything has to stay.','Motion photograph, line field, pale green statement bar')

# 17 / an impossible aperture held in a very human grid.
c=canvas('#e8e8da');place(c,source('stone-arch'),(0,90,1200,1370),(.5,.5))
rect(c,(0,0,1200,120),'#e8e8da');track(c,'THE OTHER SIDE',50,39,24,6,fill='#203d3b')
track(c,'OF HERE / 17',803,39,22,3,fill='#203d3b')
rect(c,(0,1250,1200,1600),'#e8e8da');fitted(c,'LOOK AGAIN.',(50,1287,1090,185),'serifbold','#183c3c')
lines(c,56,1510,['A doorway is a decision.'],23,'mono','#183c3c')
save(c,'look-again','Look again',['stone-arch'],'Perspective','A doorway is a decision.','Monumental aperture crop, formal editorial grid')

# 18 / flowers occupy the type itself; a graphic field holds the rest.
c=canvas('#222d64');im=source('lilies');type_image(c,'BLOOM',(45,90,1110,330),im,'display',370)
place(c,im,(210,480,780,900),(.51,.47))
rect(c,(0,1375,1200,1600),'#e3e9ef');fitted(c,'STILL MOVING.',(48,1402,1100,130),'display','#283879')
track(c,'NOTHING IN BLOOM STAYS',73,1540,18,3,fill='#283879')
save(c,'still-moving','Still moving',['lilies'],'Growth','Nothing in bloom stays still.','Photo-filled display lettering, vertical lily print')

# 19 / the soft flowers are deliberately printed sharply as little boxes.
c=canvas('#f1e5dc');im=source('soft-flowers')
for j,(x,y,w,h) in enumerate([(64,85,490,530),(635,120,500,410),(195,740,840,510)]):
 place(c,im,(x,y,w,h),(.2+j*.29,.5));rect(c,(x,y,x+w,y+h),None,'#a6426a',3)
text(c,'TENDER',64,578,145,'serifbold','#9d285b')
text(c,'is a verb.',65,1300,130,'italic','#9d285b')
track(c,'19 / USE IT OFTEN.',69,1518,20,6,fill='#9d285b')
save(c,'tender-is-a-verb','Tender is a verb',['soft-flowers'],'Care','Tender is a verb. Use it often.','Cropped photo triptych and intimate italic typography')

# 20 / the luxury image turned into a question of excess, with no false drama.
c=canvas('#e9e1ce');place(c,source('burning-car'),(0,0,1200,1360),(.5,.48))
rect(c,(0,0,1200,328),'#112b20');text(c,'A QUIET',47,25,142,'serifbold','#e9e1ce')
text(c,'kind of excess.',50,224,56,'italic','#d4e647')
rect(c,(0,1320,1200,1600),'#d4e647');lines(c,55,1370,['20  /  GOOD TASTE HAS','A STRANGE AFTERLIFE.'],31,'mono','#183323',1.44)
save(c,'quiet-excess','A quiet kind of excess',['burning-car'],'Desire','Good taste has a strange afterlife.','Contrasting formal serif and acid footer over a surreal car photograph')

# 21 / widescreen flower, the image occupies the lettering and spills below it.
c=Image.new('RGB',(1600,1100),'#e7e9ec');im=source('blue-flower')
place(c,im,(880,0,720,1100),(.52,.45))
rect(c,(0,0,930,1100),'#e8e9e8')
track(c,'COLOUR STUDY / 21',72,66,23,7,fill='#163b91')
type_image(c,'BLUE',(58,230,810,245),im,'serifbold',355)
type_image(c,'HOUR',(58,495,810,245),im,'serifbold',355)
lines(c,75,875,['The day changes colour','before it changes its mind.'],29,'serif','#163b91',1.36)
save(c,'blue-hour','Blue hour',['blue-flower'],'Light','The day changes colour before it changes its mind.','Image-filled Besley lettering, open image edge, blue monochrome')

# 22 / isolated stippled cloud, editorial black as actual negative space.
c=Image.new('RGB',(1600,1100),'#080b11');im=source('cloud-isolated')
place(c,im,(615,54,915,805),(.52,.5))
rect(c,(0,810,1600,1100),'#eceee6')
fitted(c,'NO FORECAST.',(42,839,1510,173),'display','#182c8d')
track(c,'WEATHER IS NOT A PROMISE.',62,1043,19,7,fill='#182c8d')
lines(c,55,82,['22 / THE ATMOSPHERE','DOES NOT OWE US CLARITY.'],26,'mono','#f2f0e9')
save(c,'no-forecast','No forecast',['cloud-isolated'],'Uncertainty','Weather is not a promise.','Isolated photographic cloud, negative space, sharp institutional type')

# 23 / butterfly as a pinprick of evidence in a vast indigo field.
c=Image.new('RGB',(1600,1100),'#142f83');im=source('butterfly')
place(c,im,(620,170,540,760),(.5,.46))
for r in (290,410,545):ellipse(c,(890-r,550-r,890+r,550+r),None,'#97c8e6',2)
fitted(c,'SMALL', (55,68,690,175),'serifbold','#e4f2ee')
fitted(c,'MIRACLES.',(45,865,1510,145),'serifbold','#e4f2ee')
track(c,'23 / NO MEASUREMENT FOR WONDER',63,1035,20,5,fill='#dceaf2')
save(c,'small-miracles','Small miracles',['butterfly'],'Wonder','No measurement for wonder.','Radial specimen marks over a small butterfly photograph')

# 24 / same flower, different tempo: sharply paced typographic anatomy.
c=Image.new('RGB',(1600,1100),'#f4e8e3');im=source('pink-flower')
place(c,im,(710,0,890,1100),(.5,.5))
rect(c,(55,67,900,755),'#ee6749')
fitted(c,'LOOK', (80,97,760,160),'display','#262a66')
fitted(c,'CLOSER.', (80,280,770,160),'display','#262a66')
text(c,'again.',99,515,135,'italic','#f9eddf')
lines(c,92,850,['AN ORDINARY THING','CAN HOLD YOUR ATTENTION.'],29,'mono','#332858',1.4)
save(c,'look-closer','Look closer',['pink-flower'],'Attention','An ordinary thing can hold your attention.','Square colour panel, raw macro photograph and italic interruption')

(ROOT/'works.json').write_text(json.dumps(records,indent=2,ensure_ascii=False),encoding='utf8')
