"""Records every line in lines.js with Kokoro, plus the wagyu chorus, into voices.mp3 and voices.js.
   Needs: pip install kokoro-onnx soundfile scipy pyworld, ffmpeg, and in ~/.cache/kokoro the two model files
   kokoro-v1.0.onnx and voices-v1.0.bin (github.com/thewh1teagle/kokoro-onnx, release model-files-v1.0)."""
import json, re, subprocess
from pathlib import Path
import numpy as np, pyworld as pw
from kokoro_onnx import Kokoro
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, iirpeak, iirnotch, lfilter, resample_poly

HERE = Path(__file__).resolve().parent.parent
M = Path.home() / '.cache' / 'kokoro'
k = Kokoro(str(M / 'kokoro-v1.0.onnx'), str(M / 'voices-v1.0.bin'))
SR = 24000
# speaker: (Kokoro voice, pitch, speed)
CAST = {'dave': ('bm_fable', 1.0, 1.08), 'sarah': ('bf_emma', 1.0, 1.06), 'jack': ('bm_daniel', 1.05, 1.02)}

def trim(a, th=.012):
    i = np.flatnonzero(np.abs(a) > th); return a[max(0, i[0] - 240):i[-1] + 900] if len(i) else a
def level(a):
    v = a[np.abs(a) > .02]; a = a * (.11 / np.sqrt(np.mean(v ** 2))); return np.tanh(a * 1.1) / 1.1
def pitched(a, p):
    if p == 1: return a
    n = int(round(100 * p)); return resample_poly(a, 100, n)
def bunged(a):  # a blocked nose: no air above 3 kHz, a hole at 1 kHz and a honk at 300 Hz
    a = sosfilt(butter(3, 3000, 'low', fs=SR, output='sos'), a)
    b, c = iirnotch(1000, 1.6, SR); a = lfilter(b, c, a)
    b, c = iirpeak(300, 2, SR); return a + .7 * lfilter(b, c, a)
def say(who, text, phon=False):
    v, p, s = CAST[who]; a, sr = k.create(text, voice=v, speed=s / p, lang='en-gb', is_phonemes=phon); assert sr == SR; return pitched(trim(a.astype(np.float64)), p)

def sing(who, notes, bpm, total):
    """notes: (beat, length, syllable phonemes, hz)"""
    out = np.zeros(int(total * 60 / bpm * SR) + SR); cache = {}
    for b, d, syl, hz in notes:
        if syl not in cache:
            x = np.ascontiguousarray(say(who, syl, True)); f0, t = pw.harvest(x, SR, f0_floor=60, f0_ceil=500); cache[syl] = (f0, pw.cheaptrick(x, f0, t, SR), pw.d4c(x, f0, t, SR))
        f0, sp, ap = cache[syl]; n = int(d * 60 / bpm / .005 * .97); m = len(f0)
        head, tail = min(14, n // 3), min(14, n // 3)              # keep consonants at speed, stretch the vowel
        idx = np.concatenate([np.arange(head), np.linspace(head, m - tail - 1, max(1, n - head - tail)), np.arange(m - tail, m)]).clip(0, m - 1).astype(int)
        tt = np.arange(len(idx)) * .005; vib = 1 + .012 * np.sin(tt * 2 * np.pi * 5.4) * np.clip((tt - .25) * 4, 0, 1)
        voiced = np.convolve(f0[idx] > 0, np.ones(5), 'same') > 0
        y = pw.synthesize(np.where(voiced, hz * vib, 0.), np.ascontiguousarray(sp[idx]), np.ascontiguousarray(ap[idx]), SR)
        e = np.ones(len(y)); r = min(480, len(y) // 4); e[:r] = np.linspace(0, 1, r); e[-r:] = np.linspace(1, 0, r); y *= e
        i = int(b * 60 / bpm * SR); out[i:i + len(y)] += y[:len(out) - i]
    return level(out)

HZ = {n: 440 * 2 ** ((m - 69) / 12) for n, m in {'C3': 48, 'F2': 41, 'F3': 53, 'G3': 55, 'C4': 60, 'E4': 64, 'F4': 65, 'G4': 67, 'A4': 69, 'C5': 72, 'D5': 74}.items()}
SYL = ['ˈeɪ', 'fˈaɪv', 'wˈæɡ', 'jˈuː']
# beats and lengths for each "A-five wa-gyu", to the tune everybody knows from the big Handel number
BARS = [[(0, 1.5), (1.5, .5), (2, .5), (2.5, 1)], [(4, 1.5), (5.5, .5), (6, .5), (6.5, 1)], [(8, .5), (8.5, .5), (9, .5), (9.5, .5)], [(10, .5), (10.5, .5), (11, .5), (11.5, .5)], [(12, 2), (14, 2), (16, 1.5), (17.5, 4)]]
PARTS = {'sarah': ['C5 G4 A4 G4', 'C5 G4 A4 G4', 'C5 C5 D5 C5', 'C5 C5 D5 C5', 'C5 C5 C5 C5'],
         'jack': ['E4 E4 F4 E4', 'E4 E4 F4 E4', 'G4 G4 G4 G4', 'G4 G4 G4 G4', 'F4 F4 E4 E4'],
         'dave': ['C3 C3 F3 C3', 'C3 C3 F3 C3', 'C3 C3 G3 C3', 'C3 C3 G3 C3', 'F3 F3 C3 C3']}

def main():
    src = (HERE / 'lines.js').read_text(encoding='utf-8'); lines = json.loads(src[src.index('= {') + 2:])
    clips = {}
    for i, (who, cap, *alt) in lines.items():
        t = alt[0] if alt else cap; a = say(who, t.lstrip('/'), t[0] == '/'); a = bunged(a) if i[0] == 'k' and who == 'dave' else a; clips[i] = level(a)
    clips['achoo'] = level(bunged(np.concatenate([say('dave', 'Ah, ahh,'), np.zeros(5000), say('dave', 'Choo!') * 1.6])))
    song = sum(g * sing(w, [(b, d, s, HZ[n]) for bar, ns in zip(BARS, PARTS[w]) for (b, d), s, n in zip(bar, SYL, ns.split())], 104, 23) for w, g in {'sarah': 1, 'jack': .8, 'dave': .9}.items())
    clips['songWagyu'] = np.tanh(song * .8)
    out, at, idx = [np.zeros(2400)], 2400, {}
    for i, a in clips.items():
        idx[i] = [round(at / SR, 3), round(len(a) / SR, 3)]; gap = np.zeros(2880); out += [a, gap]; at += len(a) + len(gap)
    wav = Path('/tmp/rws.wav'); wavfile.write(wav, SR, (np.concatenate(out).clip(-1, 1) * 32000).astype(np.int16))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(wav), '-b:a', '64k', str(HERE / 'voices.mp3')], check=True); wav.unlink()
    (HERE / 'voices.js').write_text('/* Made by tools/voices.py: [start, length] in seconds within voices.mp3 */\nconst CLIPS = ' + json.dumps(idx) + ';\n')
    print(len(clips), 'clips', round(at / SR), 's'); print({i: d for i, (s, d) in idx.items()})
if __name__ == '__main__': main()
