import { Icon } from './icons';
import { useEffect, useRef, useState } from 'preact/hooks';
import { loadAudio, saveAudio } from '../db';
import { newId } from '../store';

const TYPES = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg;codecs=opus'];

export const canRecord = () => typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;

/** Voice note recorder. Audio is stored only on this device and never transcribed by a cloud service. */
export function Recorder(p: { audioId: string | null; onChange: (id: string | null) => void; autoStart?: boolean }) {
  const [rec, setRec] = useState<MediaRecorder | null>(null);
  const [secs, setSecs] = useState(0);
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const chunks = useRef<Blob[]>([]);
  const live = useRef<{ recorder: MediaRecorder; stream: MediaStream; discard: boolean } | null>(null);

  // Leaving the screen while recording must release the microphone, not keep recording unseen.
  useEffect(() => () => {
    const l = live.current;
    if (!l) return;
    l.discard = true;
    l.stream.getTracks().forEach((t) => t.stop());
    if (l.recorder.state !== 'inactive') l.recorder.stop();
    live.current = null;
  }, []);

  useEffect(() => {
    let u: string | null = null;
    if (p.audioId) loadAudio(p.audioId).then((b) => { if (b) { u = URL.createObjectURL(b); setUrl(u); } });
    else setUrl(null);
    return () => { if (u) URL.revokeObjectURL(u); };
  }, [p.audioId]);

  useEffect(() => {
    if (!rec) return;
    const id = window.setInterval(() => setSecs((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [rec]);

  const start = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const type = TYPES.find((t) => MediaRecorder.isTypeSupported?.(t));
      const r = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      chunks.current = [];
      r.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      const session = { recorder: r, stream, discard: false };
      live.current = session;
      r.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        if (live.current === session) live.current = null;
        if (session.discard) return;
        const blob = new Blob(chunks.current, { type: r.mimeType || type || 'audio/webm' });
        const id = newId();
        await saveAudio(id, blob);
        p.onChange(id);
        setRec(null);
      };
      r.start(1000);
      setSecs(0);
      setRec(r);
    } catch {
      setError('Microphone not available. You can type instead.');
    }
  };

  useEffect(() => { if (p.autoStart && canRecord()) void start(); }, []);

  if (!canRecord()) return null;
  return (
    <div class="stack">
      {rec ? (
        <button type="button" class="btn big primary" onClick={() => rec.stop()}>
          <span class="rec"><span class="dot" /> Recording {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')} — tap to stop</span>
        </button>
      ) : (
        <button type="button" class="btn big" onClick={start}><Icon name="mic" />{p.audioId ? 'Record again' : 'Record a voice note'}</button>
      )}
      {url && !rec && (
        <div class="row">
          <audio controls src={url} style="flex:1" />
          <button type="button" class="btn ghost" onClick={() => p.onChange(null)} aria-label="Remove voice note"><Icon name="close" /></button>
        </div>
      )}
      {error && <div class="small" style="color:var(--warn)">{error}</div>}
    </div>
  );
}
