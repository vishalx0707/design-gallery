"""Prepare small web thumbnails and a file:// friendly data bundle."""
import json, shutil
from pathlib import Path
from PIL import Image

root=Path(__file__).resolve().parent
works=json.loads((root/'works.json').read_text(encoding='utf8'))
sources=json.loads((root/'sources.json').read_text(encoding='utf8'))
source_by_name={s['name']:s for s in sources}
thumbs=root/'thumbs';thumbs.mkdir(exist_ok=True)
for work in works:
 image=Image.open(root/work['image']).convert('RGB');image.thumbnail((850,850),Image.Resampling.LANCZOS)
 thumb=thumbs/(work['slug']+'.webp');image.save(thumb,'WEBP',quality=85,method=6)
 work['thumbnail']='thumbs/'+thumb.name
 work['sourceLinks']=[{'name':s,'url':source_by_name[s]['source_pin']} for s in work['sources']]
(root/'data.js').write_text('window.GALLERY_WORKS = '+json.dumps(works,ensure_ascii=False)+';\n',encoding='utf8')

fontroot=Path(r'C:\dev\designer tool\research\typography\font-library')
names={
 'Anybody-Black.ttf':'anybody-black.ttf',
 'Besley-Regular.ttf':'besley.ttf',
 'Besley-Italic.ttf':'besley-italic.ttf',
 'Commissioner-Regular.ttf':'commissioner.ttf',
 'Commissioner-Bold.ttf':'commissioner-bold.ttf',
 'DepartureMono-Regular.otf':'departure-mono.otf',
}
fontdir=root/'fonts';fontdir.mkdir(exist_ok=True)
for original,dest in names.items():
 source=next(fontroot.rglob(original))
 shutil.copyfile(source,fontdir/dest)
print(f'{len(works)} works, {len(sources)} source photographs, {len(names)} font files')
