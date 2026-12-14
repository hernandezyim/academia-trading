"""Convierte el texto de una escena en lo que debe decir la voz: números, símbolos y siglas en palabras.
El texto que se ve (y la clave del audio) no cambia; solo lo que se le pasa a la voz."""
import re
U = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince',
     'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco',
     'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve']
D = {3: 'treinta', 4: 'cuarenta', 5: 'cincuenta', 6: 'sesenta', 7: 'setenta', 8: 'ochenta', 9: 'noventa'}
C = {1: 'ciento', 2: 'doscientos', 3: 'trescientos', 4: 'cuatrocientos', 5: 'quinientos', 6: 'seiscientos', 7: 'setecientos', 8: 'ochocientos', 9: 'novecientos'}

def entero(n):
    if n < 30: return U[n]
    if n < 100: return D[n // 10] + ('' if n % 10 == 0 else ' y ' + U[n % 10])
    if n == 100: return 'cien'
    if n < 1000: return C[n // 100] + ('' if n % 100 == 0 else ' ' + entero(n % 100))
    if n < 1_000_000:
        m, r = divmod(n, 1000)
        return ('mil' if m == 1 else entero(m).replace('uno', 'un') + ' mil') + ('' if r == 0 else ' ' + entero(r))
    m, r = divmod(n, 1_000_000)
    return ('un millón' if m == 1 else entero(m).replace('uno', 'un') + ' millones') + ('' if r == 0 else ' ' + entero(r))

def numero(s):
    s = s.replace(',', '')
    if '.' in s:
        a, b = s.split('.')
        b = b.rstrip('0')
        txt = entero(int(a or 0))
        if b: txt += ' coma ' + (' '.join(U[int(c)] for c in b) if b.startswith('0') or len(b) > 2 else entero(int(b)))
        return txt
    return entero(int(s))

SIGLAS = {'MACD': 'eme a ce de', 'RSI': 'erre ese i', 'ATR': 'a te erre', 'USDT': 'u ese de te', 'PNL': 'pe ene ele', 'BNB': 'be ene be',
          'BTC': 'be te ce', 'ETH': 'e te hache', 'FOMO': 'fomo', 'DCA': 'de ce a', 'EMA': 'ema', 'SMA': 'ese eme a', 'KYC': 'ka i ce', 'P2P': 'pe tu pe'}

def para_voz(t):
    t = t.replace('(', '').replace(')', '')
    t = re.sub(r'(?<=\d)\s*×\s*(?=\d)', ' por ', t).replace('×', ' por ')
    t = t.replace('÷', ' entre ')
    t = re.sub(r'\s[−-]\s', ' menos ', t)
    t = t.replace(' + ', ' más ')
    t = t.replace(' = ', ' igual a ').replace('=', ' igual a ')
    t = re.sub(r'(^|\s)\+(?=\d)', r'\1más ', t)
    t = re.sub(r'(\d[\d,]*(?:\.\d+)?)\s?%', lambda m: numero(m.group(1)) + ' por ciento', t)
    t = re.sub(r'\b(\d+)x\b', lambda m: numero(m.group(1)) + ' equis', t)
    t = re.sub(r'\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+\.\d+|\d+', lambda m: numero(m.group(0)), t)
    for k, v in SIGLAS.items(): t = re.sub(r'\b' + k + r'\b', v, t)
    t = re.sub(r'\bK\b', 'ka', t)
    t = re.sub(r'\bLa D\b', 'La de', t)
    return re.sub(r'\s+', ' ', t).strip()

if __name__ == '__main__':
    import json, sys
    T = json.load(open(sys.argv[1]))
    for k, v in T.items():
        n = para_voz(v)
        if n != v: print(v, '\n  →', n)
