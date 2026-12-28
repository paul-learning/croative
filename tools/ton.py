"""Erzeugt fehlende Aufnahmen für neue Kurstexte und hängt sie an public/audio/*.mp3 an.
Braucht: node, ffmpeg, pip install sherpa-onnx numpy und das Modell
sherpa-onnx-supertonic-3-tts-int8-2026-05-11 (github.com/k2-fsa/sherpa-onnx, Release tts-models).
Aufruf: python3 tools/ton.py <Modellordner>"""
import json, os, subprocess, sys
import numpy as np, sherpa_onnx as so
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
todo = json.loads(subprocess.check_output(['node', os.path.join(root, '..', 'tools', 'texte.js')]))
d = os.path.join(sys.argv[1], '')
c = so.OfflineTtsSupertonicModelConfig(**{k: d + k + '.int8.onnx' for k in ('duration_predictor', 'text_encoder', 'vector_estimator', 'vocoder')},
                                       tts_json=d + 'tts.json', unicode_indexer=d + 'unicode_indexer.bin', voice_style=d + 'voice.bin')
tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=c, num_threads=4)))
VOICE = {'w': 0, 'Mama': 4, 'Ivana': 1, 'Marko': 5, 'Kellner': 8, 'Lucía': 1, 'Marta': 4, 'Pablo': 5, 'Camarero': 8}  # 0-4 Frauen, 5-9 Männer
src = open(root + '/audio.js', encoding='utf-8').read()
index = json.loads(src[src.index('{'):src.rindex('}') + 1])
for i, x in enumerate(todo):
    g = so.GenerationConfig()
    g.sid, g.speed, g.num_steps, g.extra = VOICE.get(x['k'], (3, 5)[i % 2]), .85 if x['k'] == 'w' else .92, 12, {'lang': x.get('lang', 'hr')}
    text = x['t'].removeprefix('en:').removeprefix('de:').removeprefix('es:').replace('DLRG', 'De-Ell-Err-Geh')  # nur Kennung der Sprache
    a = tts.generate(text if text[-1] in '.!?' else text + '.', g)
    s, sr = np.array(a.samples, dtype=np.float32), a.sample_rate
    loud = np.abs(s) > .012
    s = s[max(0, loud.argmax() - int(.04 * sr)):len(s) - loud[::-1].argmax() + int(.12 * sr)]
    s = s / max(.05, np.abs(s).max()) * .85
    mp3 = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-ar', '24000', '-b:a', '48k',
                          '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], input=s.tobytes(), stdout=subprocess.PIPE, check=True).stdout
    f = f"{root}/audio/{x['u']}.mp3"
    index[x['t']] = [x['u'], os.path.getsize(f) if os.path.exists(f) else 0, len(mp3)]
    open(f, 'ab').write(mp3)
    print(x['t'])
open(root + '/audio.js', 'w', encoding='utf-8').write('// Text -> [Paket, Startbyte, Länge] in audio/<Paket>.mp3\nconst AUDIO = ' + json.dumps(index, ensure_ascii=False).replace('], ', '],\n') + ';\n')
print(len(todo), 'neue Aufnahmen')
