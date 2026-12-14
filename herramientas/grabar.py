"""Graba la voz natural del Conde (Andrew multilingüe, sin eco) para todas las clases.
Uso: python grabar.py textos.json carpeta_voz   (textos.json lo genera volcar.js)
Necesita edge-tts (pip) y ffmpeg. Borra los audios que ya no se usan."""
import asyncio, json, os, subprocess, sys, tempfile
import edge_tts
from voz_texto import para_voz
VOZ, TONO, RITMO = 'en-US-AndrewMultilingualNeural', '+0Hz', '+0%'
FILTRO = 'volume=2dB,alimiter=limit=0.95'
src, dest = sys.argv[1], sys.argv[2]
os.makedirs(dest, exist_ok=True)
T = json.load(open(src))
sem = asyncio.Semaphore(5)
tmp = tempfile.mkdtemp()
async def uno(k, t):
    f = os.path.join(dest, k + '.mp3')
    if os.path.exists(f) and os.path.getsize(f) > 2000: return 0
    async with sem:
        crudo = os.path.join(tmp, k + '.mp3')
        for i in range(5):
            try:
                await edge_tts.Communicate(para_voz(t), VOZ, pitch=TONO, rate=RITMO).save(crudo)
                p = await asyncio.create_subprocess_exec('ffmpeg', '-loglevel', 'error', '-y', '-i', crudo, '-af', FILTRO, '-ac', '1', '-b:a', '40k', f)
                await p.wait()
                if p.returncode == 0 and os.path.getsize(f) > 2000: return 1
            except Exception:
                pass
            await asyncio.sleep(2 + i * 3)
        print('FALLO', k); return 0
async def main():
    r = await asyncio.gather(*[uno(k, t) for k, t in T.items()])
    sobran = [x for x in os.listdir(dest) if x.endswith('.mp3') and x[:-4] not in T]
    for x in sobran: os.remove(os.path.join(dest, x))
    print('nuevos', sum(r), 'borrados', len(sobran), 'total', len([x for x in os.listdir(dest) if x.endswith('.mp3')]))
asyncio.run(main())
