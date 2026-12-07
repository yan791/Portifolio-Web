# Recorta o avatar 3D gerado (fundo cinza liso) para a capa.
# Entrada: ../material/avatar/avatar-N.png   Saída: public/avatar/yan.webp (1024 px) e yan-m.webp (640 px)
# Uso: python ferramentas/recortar_avatar.py [arquivo] [--busto]
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from rembg import remove, new_session

raiz = Path(__file__).resolve().parent.parent
args = [a for a in sys.argv[1:] if not a.startswith('--')]
busto = '--busto' in sys.argv
origem = Path(args[0]) if args else raiz.parent / 'material' / 'avatar' / 'avatar-cabeca.png'
saida = raiz / 'public' / 'avatar'
saida.mkdir(parents=True, exist_ok=True)

plano = Image.open(origem).convert('RGB')
rgba = remove(plano, session=new_session('isnet-general-use'), post_process_mask=True).convert('RGBA')
alfa = np.asarray(rgba)[..., 3].astype(np.float32) / 255.0
cor = np.asarray(plano).astype(np.float64) / 255.0
try:
    from pymatting import estimate_foreground_ml
    cor = estimate_foreground_ml(cor, alfa.astype(np.float64))
except Exception as e:
    print('aviso: sem estimativa de borda', e)

# no busto os ombros encostam na borda de baixo: a base fica opaca (a cabeça flutuante não precisa)
if busto:
    base = int(alfa.shape[0] * 0.97)
    alfa[base:] = np.where(alfa[base:] > 0.2, 1.0, alfa[base:])

rgb = Image.fromarray((np.clip(cor, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(radius=1.0, percent=35, threshold=2))
final = Image.merge('RGBA', (*rgb.split(), Image.fromarray((alfa * 255).astype(np.uint8))))
ys, xs = np.where(alfa > 0.03)
final = final.crop((max(0, xs.min() - 6), max(0, ys.min() - 6), min(final.width, xs.max() + 7), final.height if busto else min(final.height, ys.max() + 7)))
final.save(saida / 'yan.webp', 'WEBP', quality=88, method=6)
m = final.resize((640, round(final.height * 640 / final.width)), Image.LANCZOS)
m.save(saida / 'yan-m.webp', 'WEBP', quality=86, method=6)
print(final.size, m.size, [(p.name, p.stat().st_size // 1024) for p in saida.iterdir()])
