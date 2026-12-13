import asyncio, json, os, sys
import edge_tts
src, dest = sys.argv[1], sys.argv[2]
os.makedirs(dest, exist_ok=True)
T = json.load(open(src))
sem = asyncio.Semaphore(4)
async def uno(k, t):
    f = os.path.join(dest, k + '.mp3')
    if os.path.exists(f) and os.path.getsize(f) > 2000: return 0
    async with sem:
        for i in range(4):
            try:
                await edge_tts.Communicate(t, 'es-MX-JorgeNeural', pitch='-8Hz', rate='-2%').save(f)
                return 1
            except Exception as e:
                await asyncio.sleep(2 + i * 3)
        print('FALLO', k); return 0
async def main():
    r = await asyncio.gather(*[uno(k, t) for k, t in T.items()])
    print('nuevos', sum(r), 'total', len([x for x in os.listdir(dest) if x.endswith('.mp3')]))
asyncio.run(main())
