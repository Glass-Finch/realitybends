"""Time the words: when is each line of a song sung?

The words are known, so this does not transcribe. A speech model says which sounds are likely in every
twenty-fifth of a second, and the one path through the song that fits all the words in order gives the times.

Run it after adding a song with lyrics, or after changing the lines of one:
  npm run pages                      (a song with changed lines has to come out of data/times.json first)
  python3 scripts/sing.py <model folder> <short link> [<short link> ...]
  npm run pages

It needs ffmpeg, `pip install numpy onnxruntime kaldi-native-fbank`, and this model, unpacked anywhere outside the repository:
  https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-nemo-ctc-en-conformer-large.tar.bz2
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import kaldi_native_fbank as knf
import numpy as np
import onnxruntime as ort

ROOT = Path(__file__).resolve().parent.parent
RATE, FRAME = 16000, 0.04  # the model answers every 40 milliseconds
WINDOW, PAD = 20, 4  # seconds heard at a time, and the overlap on each side
BLANK, GAP, NONE = 128, -1, -1e9
STRAY = -1.6  # what it costs to call a moment of sound nobody's line: an ad lib, a guitar
SILENCE = 4  # a pause longer than this puts the light out
DIGITS = 'zero one two three four five six seven eight nine'.split()


def pieces(word, vocab):
    """Split a word into the fewest pieces the model knows."""
    text = '\u2581' + word
    best = [[]] + [None] * len(text)
    for i in range(len(text)):
        for j in range(i + 1, min(len(text), i + 8) + 1):
            if best[i] is not None and text[i:j] in vocab and (best[j] is None or len(best[i]) + 1 < len(best[j])):
                best[j] = best[i] + [vocab[text[i:j]]]
    return best[-1] or []


def tokens(line, vocab):
    line = line.lower().replace('\u2019', "'").replace('\u00e9', 'e').replace('\u00e0', 'a')
    line = re.sub(r'\d', lambda m: f' {DIGITS[int(m[0])]} ', line)
    return [t for w in re.findall(r"[a-z']+", line) if w.strip("'") for t in pieces(w.strip("'"), vocab)]


def features(sound):
    opts = knf.FbankOptions()
    frame, mel = opts.frame_opts, opts.mel_opts
    frame.dither, frame.samp_freq, frame.snip_edges, frame.remove_dc_offset = 0, RATE, False, False
    frame.window_type, frame.preemph_coeff = 'hann', 0.97
    mel.num_bins, mel.low_freq, mel.high_freq, mel.is_librosa = 80, 0, RATE / 2, True
    bank = knf.OnlineFbank(opts)
    bank.accept_waveform(RATE, sound.tolist())
    bank.input_finished()
    grid = np.stack([bank.get_frame(i) for i in range(bank.num_frames_ready)])
    return ((grid - grid.mean(0)) / (grid.std(0) + 1e-5)).astype('float32')


def listen(model, mp3):
    """How likely every sound is, for every frame of the song."""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(mp3), '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    sound = np.frombuffer(raw, 'float32')
    length, heard = len(sound) / RATE, []
    for t in np.arange(0, length, WINDOW):
        a, b = max(0, t - PAD), min(length, t + WINDOW + PAD)
        grid = features(sound[int(a * RATE):int(b * RATE)])
        out = model.run(None, {'audio_signal': grid.T[None], 'length': np.array([len(grid)])})[0][0]
        first, count = round((t - a) / FRAME), round((min(length, t + WINDOW) - t) / FRAME)
        heard.append(out[first:first + count])
    return np.concatenate(heard)


def align(heard, lines):
    """The best path through all the lines in order. Gives [start, end] in seconds for each."""
    states = [(GAP, -1)]
    for n, line in enumerate(lines):
        for k, t in enumerate(line):
            states += ([(BLANK, -1)] if k else []) + [(t, n)]
        states.append((GAP, -1))
    ids = np.array([s for s, _ in states])
    stray = np.maximum(heard[:, BLANK], heard.max(1) + STRAY)
    cost = np.where(ids == GAP, stray[:, None], heard[:, np.maximum(ids, 0)])
    # A blank or a gap may be jumped over, unless it is what tells two equal sounds apart.
    jump = np.zeros(len(ids), bool)
    jump[2:] = (ids[2:] != ids[:-2]) & np.isin(ids[1:-1], (GAP, BLANK)) & (ids[2:] != GAP) & (ids[2:] != BLANK)
    score = np.full(len(ids), NONE)
    score[:2] = cost[0, :2]
    back = np.zeros(cost.shape, 'int8')
    for t in range(1, len(heard)):
        ways = np.stack([score, np.r_[NONE, score[:-1]], np.where(jump, np.r_[NONE, NONE, score[:-2]], NONE)])
        back[t] = ways.argmax(0)
        score = ways.max(0) + cost[t]
    at, times = len(ids) - (1 if score[-1] >= score[-2] else 2), [None] * len(lines)
    for t in range(len(heard) - 1, -1, -1):
        line = states[at][1]
        if line >= 0:
            times[line] = [t * FRAME, times[line][1] if times[line] else (t + 2) * FRAME]
        at -= int(back[t, at])
    return times


def written(times):
    """One entry per line: its start, and its end when a long silence follows."""
    nexts = [t[0] for t in times[1:]] + [float('inf')]
    return ' '.join(f'{a:.1f}' + (f'-{b + 0.8:.1f}' if n - b > SILENCE else '') for (a, b), n in zip(times, nexts))


def main(folder, slugs):
    vocab = {}
    for row in (Path(folder) / 'tokens.txt').read_text('utf8').splitlines():
        piece, n = row.rsplit(' ', 1)
        vocab[piece] = int(n)
    model = ort.InferenceSession(str(Path(folder) / 'model.int8.onnx'), providers=['CPUExecutionProvider'])
    words = json.loads((ROOT / 'data/lines.json').read_text('utf8'))
    book = ROOT / 'data/times.json'
    for slug in slugs:
        lines = [tokens(l, vocab) for l in words[slug].split('\n')]
        times = iter(align(listen(model, ROOT / 'audio' / f'{slug}.mp3'), [l for l in lines if l]))
        # A line with nothing to say, like a lone sign, lights with the line before it.
        out, last = [], [0, 0]
        for line in lines:
            last = next(times) if line else last
            out.append(last)
        known = json.loads(book.read_text('utf8')) | {slug: written(out)}
        book.write_text('{' + ',\n'.join(f'"{s}":"{known[s]}"' for s in sorted(known)) + '}\n', 'utf8')
        print(slug, len(out), 'lines', flush=True)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
