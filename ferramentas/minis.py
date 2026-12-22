"""Versões leves das imagens do site: assets/mini (até 480 px, quadradinhos do índice, serviços e notebook)
e assets/medio (até 1000 px, capas dos cartões de projeto; a ficha continua abrindo a original).
Lê o site montado em _site/ e cria as que faltam para as imagens marcadas com data-mini.
Imagem nova sem miniatura continua funcionando: o site usa a original até este script rodar de novo.
Uso: node ferramentas/montar.mjs && python3 ferramentas/minis.py   (precisa do Pillow)"""
import pathlib
import re

from PIL import Image, ImageOps

raiz = pathlib.Path('.')
usadas = set()
for pg in ['index.html', 'arquitetos/index.html', 'estudantes/index.html']:
    usadas |= set(re.findall(r'src="/?assets/(mini|medio)/([^"]+)" data-mini', (raiz / '_site' / pg).read_text('utf8')))
antes = depois = 0
for pasta, u in sorted(usadas):
    orig = raiz / 'assets/img' / u
    novo = raiz / 'assets' / pasta / u
    if not orig.exists():
        print('sem original:', u)
        continue
    if novo.exists() and novo.stat().st_mtime >= orig.stat().st_mtime:
        continue
    im = ImageOps.exif_transpose(Image.open(orig))
    im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
    lado = 480 if pasta == 'mini' else 1000
    im.thumbnail((lado, lado), Image.LANCZOS)
    novo.parent.mkdir(parents=True, exist_ok=True)
    fmt = {'.webp': 'WEBP', '.png': 'PNG'}.get(orig.suffix.lower(), 'JPEG')
    (im if fmt != 'JPEG' else im.convert('RGB')).save(novo, fmt, quality=80, method=6) if fmt == 'WEBP' else (im if fmt == 'PNG' else im.convert('RGB')).save(novo, fmt, quality=80)
    antes += orig.stat().st_size
    depois += novo.stat().st_size
print(f'{len(usadas)} miniaturas · {antes // 1024} KB -> {depois // 1024} KB')
