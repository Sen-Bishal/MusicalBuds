"""Cuts the app's notes and practice songs from recorded instruments.
Run from the repo root:  python -X utf8 .scripts/bake-sounds.py <folder with the unpacked sample packages>
Packages (npm pack): tonejs-instrument-piano-mp3, tonejs-instrument-guitar-acoustic-mp3 (samples CC BY 3.0),
@dsebastien/music-notation-sounds (GeneralUser GS 2.0.3, for the voices). Credits: mobile/assets/sounds/CREDITS.md"""
import io, os, struct, subprocess, sys, wave
import numpy as np

SRC, OUT, SR = sys.argv[1], 'mobile/assets/sounds', 24000
NAMES = ['C', 'Cs', 'D', 'Ds', 'E', 'F', 'Fs', 'G', 'Gs', 'A', 'As', 'B']

def decode(data, sr=SR):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'pipe:0', '-ac', '1', '-ar', str(sr), '-f', 'f32le', 'pipe:1'], input=data, capture_output=True, check=True)
    return np.frombuffer(p.stdout, '<f4').astype(float)

def start(a):  # no silence before the attack, or the key feels late
    e = np.abs(a); i = int(np.argmax(e > e.max() * 0.03))
    return a[max(0, i - 24):]

def packaged(pkg):
    root = f'{SRC}/{pkg}/package'
    return lambda m, sec: start(decode(open(f'{root}/{NAMES[m % 12]}{m // 12 - 1}.mp3', 'rb').read()))[:int(sec * SR)]

def soundfont(program):
    raw = open(f'{SRC}/music-notation-sounds/package/generaluser/p{program:03d}.sf3', 'rb').read()
    def chunk(tag):
        i = raw.index(tag); n = struct.unpack('<I', raw[i + 4:i + 8])[0]; return raw[i + 8:i + 8 + n]
    smpl, shdr = chunk(b'smpl'), chunk(b'shdr')
    heads = [struct.unpack('<20sIIIIIBbHH', shdr[i:i + 46]) for i in range(0, len(shdr) - 46, 46)]
    heads = [h for h in heads if h[9] & 0x10]
    print(program, [(h[0].split(b'\0')[0].decode(), h[6], round((h[4] - h[3]) / h[5], 2)) for h in heads])
    def cents(a, m):  # how far a note sits from true pitch: the average of all the singers, not the loudest one
        s = a[int(.15 * SR):int(1.0 * SR)]; P = np.abs(np.fft.rfft(s * np.hanning(len(s)), 2 ** 18)) ** 2; fr = np.fft.rfftfreq(2 ** 18, 1 / SR); f = 440 * 2 ** ((m - 69) / 12); num = den = 0
        for h in (1, 2, 3, 4):
            b = abs(1200 * np.log2(np.maximum(fr, 1) / (f * h))) < 70; num += (P[b] * 1200 * np.log2(fr[b] / (f * h))).sum(); den += P[b].sum()
        return num / den
    def note(m, sec, fix=None):
        if fix is None: return note(m, sec, cents(note(m, 1.0, 0), m))
        h = min(heads, key=lambda h: abs(h[6] - m)); sr = h[5]
        a = decode(smpl[h[1]:h[2]], sr); lo, hi = h[3], min(h[4], len(a))
        if not 0 <= lo < hi: lo, hi = h[3] - h[1], h[4] - h[1]
        step = 2 ** ((m - h[6] + (h[7] - fix) / 100) / 12) * sr / SR
        pos = np.arange(int(sec * SR)) * step
        pos = np.where(pos < hi, pos, lo + (pos - lo) % (hi - lo))  # hold the note by its own loop
        return np.interp(pos, np.arange(len(a)), a)
    return note

def shape(a, sec, attack=0.002, fade=0.45):
    a = a[:int(sec * SR)].copy(); n = int(attack * SR); f = min(len(a), int(fade * SR))
    a[:n] *= np.linspace(0, 1, n); a[-f:] *= np.linspace(1, 0, f) ** 1.6
    return a

def loud(a, rms, peak=0.86):  # even loudness between instruments
    a = a * rms / np.sqrt(np.mean(a[:int(0.5 * SR)] ** 2)); m = np.abs(a).max()
    return a * min(1, peak / m)

def save(name, a):
    b = io.BytesIO()
    with wave.open(f'{OUT}/{name}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(a, -1, 1) * 32767).astype('<i2').tobytes())
    print(name, round(len(a) / SR, 2), 's', os.path.getsize(f'{OUT}/{name}.wav') // 1024, 'KB')

piano, guitar = packaged('tonejs-instrument-piano-mp3'), packaged('tonejs-instrument-guitar-acoustic-mp3')
choir = soundfont(52)
SETS = {  # each row sounds right however you slide across it
    'keys': (piano, [60, 62, 64, 67, 69, 72], 1.4, 0.002, 0.17),
    'guitar': (guitar, [48, 52, 55, 60, 64, 67], 1.6, 0.002, 0.16),   # a strummed C chord
    'western': (choir, [60, 62, 64, 65, 67, 69], 1.6, 0.05, 0.14),
    'indian': (choir, [55, 57, 59, 62, 64, 67], 1.6, 0.05, 0.14),    # Sa Re Ga Pa Dha Sa
}
for k, (ins, notes, sec, attack, rms) in SETS.items():
    for i, m in enumerate(notes): save(f'{k}{i}', loud(shape(ins(m, sec), sec, attack), rms))

def song(ins, line, beat, attack, rms, total):
    out = np.zeros(int(total * SR)); t = 0.0
    for m, d in line:
        sec = min(d * beat + 0.35, total - t); a = loud(shape(ins(m, sec), sec, attack, 0.35), rms); i = int(t * SR)
        out[i:i + len(a)] += a[:len(out) - i]; t += d * beat
    return out * min(1, 0.9 / np.abs(out).max())
E4, F4, G4, D4, C4 = 64, 65, 67, 62, 60
ODE = [(E4, 1), (E4, 1), (F4, 1), (G4, 1), (G4, 1), (F4, 1), (E4, 1), (D4, 1), (C4, 1), (C4, 1), (D4, 1), (E4, 1), (E4, 1.5), (D4, .5), (D4, 2)]
RUN = [(m, 1) for m in (60, 62, 64, 65, 67, 69, 71, 72, 71, 69, 67, 65, 64, 62)] + [(60, 2)]
def packed(name, a):  # whole songs can wait a moment to start, so they are compressed; notes stay plain for an instant start
    save(name, a); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{OUT}/{name}.wav', '-c:a', 'aac', '-b:a', '80k', '-movflags', '+faststart', f'{OUT}/{name}.m4a'], check=True); os.remove(f'{OUT}/{name}.wav')
packed('ode', song(guitar, [(m - 12, d) for m, d in ODE], 0.84, .002, .16, 14)); packed('ode-keys', song(piano, ODE, 0.84, .002, .16, 14))
packed('scale', song(guitar, [(m - 12, d) for m, d in RUN], 0.6, .002, .16, 10)); packed('sargam', song(choir, [(m - 5, d) for m, d in RUN], 0.6, .04, .13, 10))
