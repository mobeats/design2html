import React, { useRef, useState } from 'react';
import JSZip from 'jszip';
import { Upload, Sparkles, Copy, Check, Loader2, Download, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function Studio() {
  const inputRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState('Bereit');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [tab, setTab] = useState('preview');
  const [copied, setCopied] = useState(false);
  const [zipping, setZipping] = useState(false);

  const onPick = (picked) => {
    const arr = Array.from(picked || []);
    const valid = arr.filter((f) => {
      if (f.size > 8 * 1024 * 1024) { setStatus(`${f.name} ist größer als 8 MB und wurde ignoriert.`); return false; }
      return true;
    });
    if (valid.length === 0) return;
    setFiles((prev) => [...prev, ...valid]);
    setStatus(`${[...files, ...valid].length} Bild(er) bereit für die KI-Analyse`);
  };

  const removeFile = (i) => {
    setFiles((prev) => {
      const next = prev.filter((_, idx) => idx !== i);
      setStatus(next.length ? `${next.length} Bild(er) bereit für die KI-Analyse` : 'Bereit');
      return next;
    });
  };

  const generate = async () => {
    if (!files.length || loading) return;
    setLoading(true);
    setStatus('KI analysiert dein Design …');
    try {
      const signed = await Promise.all(files.map(async (f) => {
        const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file: f });
        const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri });
        return signed_url;
      }));
      const res = await base44.functions.invoke('generateDesign', { file_urls: signed });
      const data = res.data;
      if (data.error) throw new Error(data.error);
      setResult(data);
      setStatus('Fertig ✓');
    } catch (e) {
      setStatus(e.message || 'Generierung fehlgeschlagen');
    } finally {
      setLoading(false);
    }
  };

  const doc = result
    ? `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${result.css}</style></head><body>${result.html}</body></html>`
    : '';

  const copy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(`<!-- HTML -->\n${result.html}\n\n/* CSS */\n${result.css}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  const downloadZip = async () => {
    if (!result || zipping) return;
    setZipping(true);
    const zip = new JSZip();
    const css = zip.folder('css');
    const js = zip.folder('js');
    const images = zip.folder('assets/images');

    // Collect all image URLs from the generated HTML
    const imgRegex = /<img[^>]+src=["']([^"']+)["']/gi;
    const urls = [];
    let m;
    let html = result.html;
    while ((m = imgRegex.exec(result.html)) !== null) {
      const src = m[1];
      if (/^https?:\/\//.test(src)) urls.push(src);
    }

    // Deduplicate URLs and download each image into assets/images/
    const unique = [...new Set(urls)];
    const nameMap = {};
    await Promise.all(unique.map(async (src, i) => {
      try {
        const res = await fetch(src);
        if (!res.ok) return;
        const blob = await res.blob();
        const ext = (src.match(/\.(png|jpe?g|webp|gif|svg)/i)?.[1] || 'jpg').toLowerCase().replace('jpeg', 'jpg');
        const name = `img-${i + 1}.${ext}`;
        images.file(name, blob);
        nameMap[src] = `assets/images/${name}`;
      } catch (e) { /* skip failed images */ }
    }));

    // Rewrite image src to local assets/images/ paths
    html = html.replace(/src=["'](https?:\/\/[^"']+)["']/gi, (s, u) => nameMap[u] ? `src="${nameMap[u]}"` : s);

    zip.file('index.html', `<!doctype html>\n<html lang="de">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width,initial-scale=1">\n  <title>Generierte Website</title>\n  <link rel="stylesheet" href="css/styles.css">\n</head>\n<body>\n${html}\n  <script src="js/main.js"></script>\n</body>\n</html>\n`);
    css.file('styles.css', result.css);
    js.file('main.js', '// Von design2html.de generiert — füge hier dein JavaScript hinzu.\n');
    zip.file('README.txt', 'design2html.de — generiertes Projekt\n\nOrdnerstruktur:\n  index.html        — Einstiegspunkt\n  css/styles.css    — generierte Styles\n  js/main.js        — für eigenes JavaScript\n  assets/images/    — alle Bilder aus dem Design\n');
    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'design2html.zip';
    a.click();
    URL.revokeObjectURL(url);
    setZipping(false);
  };

  return (
    <main className="grid gap-4 py-5 lg:grid-cols-[340px_1fr]">
      <aside className="rounded-3xl border border-border bg-card p-[22px]">
        <h2 className="text-lg font-bold">1. Design hochladen</h2>
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">PNG, JPG oder WebP · maximal 8 MB · mehrere möglich</p>
        <button
          onClick={() => inputRef.current.click()}
          className="mt-5 block w-full cursor-pointer rounded-2xl border border-dashed border-foreground/25 px-4 py-9 text-center transition-colors hover:border-primary"
        >
          <Upload className="mx-auto mb-2 h-7 w-7 text-primary" />
          <strong className="block">{files.length ? `${files.length} Bild(er) ausgewählt` : 'Dateien auswählen'}</strong>
          <small className="text-muted-foreground">{files.length ? 'Klick zum weitere hinzufügen' : 'oder hier ablegen'}</small>
        </button>
        <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" multiple hidden onChange={(e) => onPick(e.target.files)} />
        {files.length > 0 && (
          <ul className="mt-3 space-y-1.5">
            {files.map((f, i) => (
              <li key={i} className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-xs">
                <span className="truncate">{f.name} · {(f.size / 1024 / 1024).toFixed(2)} MB</span>
                <button onClick={() => removeFile(i)} className="shrink-0 text-muted-foreground hover:text-foreground"><X className="h-3.5 w-3.5" /></button>
              </li>
            ))}
          </ul>
        )}
        <button
          onClick={generate}
          disabled={!files.length || loading}
          className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3.5 font-extrabold text-primary-foreground disabled:opacity-45"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {loading ? 'Analysiere …' : 'Echte KI-Analyse starten'}
        </button>
        <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="h-[7px] w-[7px] rounded-full bg-primary shadow-[0_0_12px_hsl(var(--primary))]" />
          {status}
        </div>
      </aside>

      <section className="overflow-hidden rounded-3xl border border-border bg-card">
        <div className="flex h-[58px] items-center justify-between border-b border-border px-3.5">
          <div className="flex gap-1">
            <button onClick={() => setTab('preview')} className={`rounded-lg px-3 py-2 text-sm ${tab === 'preview' ? 'bg-foreground/10 text-foreground' : 'text-muted-foreground/70'}`}>Live Preview</button>
            <button onClick={() => setTab('code')} className={`rounded-lg px-3 py-2 text-sm ${tab === 'code' ? 'bg-foreground/10 text-foreground' : 'text-muted-foreground/70'}`}>HTML / CSS</button>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={downloadZip} disabled={!result || zipping} className="flex items-center gap-1.5 rounded-xl border border-border bg-secondary px-3.5 py-2.5 text-sm font-bold disabled:opacity-45">
              {zipping ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              {zipping ? 'Packe …' : 'ZIP'}
            </button>
            <button onClick={copy} className="flex items-center gap-1.5 rounded-xl border border-border bg-secondary px-3.5 py-2.5 text-sm font-bold">
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Kopiert' : 'Code kopieren'}
            </button>
          </div>
        </div>
        {tab === 'preview' ? (
          result ? (
            <iframe title="Vorschau" sandbox="allow-scripts" srcdoc={doc} className="h-[460px] w-full bg-white lg:h-[570px]" />
          ) : (
            <div className="grid h-[460px] place-items-center text-muted-foreground/60 lg:h-[570px]">Deine generierte Website erscheint hier.</div>
          )
        ) : (
          <pre className="m-0 h-[460px] overflow-auto bg-[#0b0b0e] p-[22px] font-mono text-[13px] leading-relaxed whitespace-pre-wrap text-foreground/80 lg:h-[570px]">
            {result ? `/* HTML */\n${result.html}\n\n/* CSS */\n${result.css}` : 'Noch kein Code generiert.'}
          </pre>
        )}
        <div className="border-t border-border px-5 py-4 text-[13px] leading-relaxed text-muted-foreground">
          <strong className="text-foreground">KI-Analyse:</strong> {result ? result.analysis : 'Noch kein Design analysiert.'}
        </div>
      </section>
    </main>
  );
}