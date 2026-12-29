"""Records the extra sound clips that only the "How it was made" page plays, into making/."""
import subprocess
from voices import *

OUT = HERE / 'making'
def save(name, a):
    wav = Path(f'/tmp/{name}.wav'); wavfile.write(wav, SR, (np.concatenate([np.zeros(1200), a, np.zeros(2400)]).clip(-1, 1) * 32000).astype(np.int16))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(wav), '-b:a', '64k', str(OUT / f'{name}.mp3')], check=True); wav.unlink()

save('cold-first', level(bunged(say('dave', "We cad't stop dow. It's the Rabbo package. It's id the callydder."))))
save('cold-clean', level(say('dave', 'wiː kˈadt stˈɒp dˈaʊ. ɪts ðə ɹˈabəʊ pˈakɪdʒ. ɪts ɪd ðə kˈalɪdə.', True)))
save('wagyu-first', level(say('jack', 'A five, wagg you.')))
for w in PARTS: save('sing-' + w, sing(w, [(b, d, s, HZ[n]) for bar, ns in zip(BARS[:3], PARTS[w]) for (b, d), s, n in zip(bar, SYL, ns.split())], 104, 11))
