# Une todo en un solo archivo: python3 src/construir.py
import base64,pathlib
d=pathlib.Path(__file__).parent
h=(d/'base.html').read_text()
for f in ['negra','texto','mono']: h=h.replace('@@'+f.upper(),base64.b64encode((d/'fuentes'/(f+'.woff2')).read_bytes()).decode())
h=h.replace('@@JS','\n'.join((d/f).read_text() for f in ['1motor.js','2vistas.js','3panel.js']))
(d.parent/'index.html').write_text(h)
import hashlib
v=hashlib.sha256(h.encode()).hexdigest()[:10]
(d.parent/'sw.js').write_text((d/'sw.js').read_text().replace('@@VERSION',v))
