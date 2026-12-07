# Converte as gravações dos sites em mídia leve para a vitrine de projetos.
# Computador: gravações do portfólio (../portfolio/imagens/projetos/<slug>/bruto.webm)
#             ou novas (../material/gravacoes/<slug>/computador.webm).
# Celular:    ../material/gravacoes/<slug>/celular.webm
# Saída: site/public/projetos/<slug>/ computador.mp4, computador-leve.mp4, celular.mp4, capa.webp, capa-celular.webp
# Uso: python ferramentas/midia.py [slug ...]
import os, subprocess, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.normpath(os.path.join(AQUI, '..', '..'))
PORTFOLIO = os.path.normpath(os.path.join(RAIZ, '..', 'portfolio', 'imagens', 'projetos'))
GRAVACOES = os.path.join(RAIZ, 'material', 'gravacoes')
PUBLICO = os.path.join(AQUI, '..', 'public', 'projetos')

# slug: (início, fim, instante da capa) do vídeo de computador
CORTES = {
    'livi': (0.4, 15.0, 1.0),
    'premier': (8.0, 24.5, 12.0),
    'sola': (0.3, 10.3, 9.6),
    'arquivo': (0.4, 15.8, 4.6),
    'ioma': (0.0, 7.6, 6.8),
    'matheus': (9.0, 29.0, 18.0),
    'volts': (4.0, 15.4, 0.5),
    'cm3': (0.0, 11.9, 0.6),
    'dr-notebook': (0.2, 10.0, 9.4),
    'jv': (0.2, 6.6, 3.2),
}
# instante da capa do celular
CAPA_CELULAR = {'sola': 4.0, 'arquivo': 6.0}


def rodar(*args):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *args], check=True)


def converter(slug):
    ini, fim, capa = CORTES[slug]
    novo = os.path.join(GRAVACOES, slug, 'computador.webm')
    src = novo if os.path.exists(novo) else os.path.join(PORTFOLIO, slug, 'bruto.webm')
    cel = os.path.join(GRAVACOES, slug, 'celular.webm')
    dst = os.path.join(PUBLICO, slug)
    os.makedirs(dst, exist_ok=True)
    h264 = ['-an', '-r', '30', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-movflags', '+faststart', '-g', '60']
    corte = ['-ss', f'{ini}', '-to', f'{fim}', '-i', src]
    rodar(*corte, *h264, '-vf', 'scale=1280:800:flags=lanczos', '-crf', '29', os.path.join(dst, 'computador.mp4'))
    rodar(*corte, *h264, '-vf', 'scale=720:450:flags=lanczos', '-crf', '30', os.path.join(dst, 'computador-leve.mp4'))
    rodar('-ss', f'{capa}', '-i', src, '-frames:v', '1', '-vf', 'scale=960:600:flags=lanczos', '-c:v', 'libwebp', '-quality', '76', os.path.join(dst, 'capa.webp'))
    if os.path.exists(cel):
        rodar('-ss', '0.3', '-i', cel, *h264, '-vf', 'scale=396:858:flags=lanczos', '-crf', '28', os.path.join(dst, 'celular.mp4'))
        rodar('-ss', f'{CAPA_CELULAR.get(slug, 1.5)}', '-i', cel, '-frames:v', '1', '-vf', 'scale=396:858:flags=lanczos', '-c:v', 'libwebp', '-quality', '76', os.path.join(dst, 'capa-celular.webp'))
    tam = {f: os.path.getsize(os.path.join(dst, f)) // 1024 for f in sorted(os.listdir(dst))}
    print(slug, tam, flush=True)


for slug in (sys.argv[1:] or CORTES):
    converter(slug)
