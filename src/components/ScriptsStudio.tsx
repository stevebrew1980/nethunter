import React, { useState } from 'react';
import { Play, Plus, Save, Trash2 } from 'lucide-react';
import { SCRIPT_TEMPLATES } from '../engine/data';

interface ScriptsStudioProps {
  savedScripts: Record<string, { content: string; executable: boolean }>;
  onSaveScript: (filename: string, content: string, executable: boolean) => void;
  onDeleteScript: (filename: string) => void;
  onRunScript: (filename: string) => void;
}

export const ScriptsStudio: React.FC<ScriptsStudioProps> = ({
  savedScripts,
  onSaveScript,
  onDeleteScript,
  onRunScript,
}) => {
  const scriptNames = Object.keys(savedScripts).sort();
  const [filename, setFilename] = useState(scriptNames[0] ?? 'sweep.sh');
  const [content, setContent] = useState(
    savedScripts[scriptNames[0] ?? '']?.content ?? SCRIPT_TEMPLATES[0].content
  );
  const [executable, setExecutable] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const loadScript = (name: string) => {
    setFilename(name);
    setContent(savedScripts[name]?.content ?? '');
    setExecutable(savedScripts[name]?.executable ?? true);
    setNotice(null);
  };

  const loadTemplate = (tplId: string) => {
    const tpl = SCRIPT_TEMPLATES.find((t) => t.id === tplId);
    if (!tpl) return;
    setFilename(tpl.filename);
    setContent(tpl.content);
    setExecutable(true);
    setNotice(`Loaded template: ${tpl.title}`);
  };

  const handleSave = () => {
    const clean = filename.trim().replace(/[^a-zA-Z0-9._-]/g, '');
    if (!clean) {
      setNotice('Enter a valid filename (e.g. sweep.sh or recon.py).');
      return;
    }
    onSaveScript(clean, content, executable);
    setFilename(clean);
    setNotice(`Saved ~/scripts/${clean}${executable ? ' (+x)' : ''}`);
  };

  const handleRun = () => {
    const clean = filename.trim().replace(/[^a-zA-Z0-9._-]/g, '');
    if (!clean) return;
    onSaveScript(clean, content, true);
    setExecutable(true);
    setFilename(clean);
    onRunScript(clean);
    setNotice(`Executed ~/scripts/${clean} in terminal`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#e6f5ef]">Script Studio</h2>
          <p className="text-[11px] text-[#7d9891]">Write custom Bash &amp; Python scripts inside ~/scripts/</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setFilename('custom.sh');
            setContent('#!/data/data/com.termux/files/usr/bin/bash\necho "[*] Custom script running..."\n');
            setExecutable(true);
            setNotice(null);
          }}
          className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] bg-[#10181f] text-[#a7c2ba] border border-[#22353d] rounded hover:border-[#34f5a8] hover:text-[#34f5a8] transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          New
        </button>
      </div>

      {/* Saved scripts list */}
      {scriptNames.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-[11px] text-[#7d9891]">Saved in ~/scripts/</div>
          <div className="flex flex-wrap gap-1.5">
            {scriptNames.map((name) => (
              <div key={name} className="flex items-center rounded border border-[#22353d] bg-[#0a1115] overflow-hidden">
                <button
                  type="button"
                  onClick={() => loadScript(name)}
                  className={`px-2 py-1 text-[11px] transition-colors cursor-pointer ${
                    filename === name ? 'text-[#34f5a8] bg-[#12221c]' : 'text-[#b4c8c2] hover:text-[#e6f5ef]'
                  }`}
                >
                  {name}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteScript(name)}
                  aria-label={`Delete script ${name}`}
                  className="px-1.5 py-1 text-[#6c857e] hover:text-[#ff6f7b] border-l border-[#1d2d35] cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Starter templates */}
      <div className="space-y-1.5">
        <div className="text-[11px] text-[#7d9891]">Starter Templates</div>
        <div className="flex flex-wrap gap-1.5">
          {SCRIPT_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => loadTemplate(tpl.id)}
              className="px-2 py-1 text-[11px] bg-[#0f171d] text-[#4cd8ff] border border-[#1f3947] rounded hover:border-[#4cd8ff] transition-colors cursor-pointer"
            >
              {tpl.title}
            </button>
          ))}
        </div>
      </div>

      {/* Editor */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <label htmlFor="script-filename" className="sr-only">Script filename</label>
          <input
            id="script-filename"
            type="text"
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
            placeholder="sweep.sh"
            className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-[#080d11] text-[#e6f5ef] border border-[#22353d] rounded focus:border-[#34f5a8] focus:outline-none"
          />
          <label className="flex items-center gap-1.5 text-[11px] text-[#9eb6b0] whitespace-nowrap cursor-pointer">
            <input
              type="checkbox"
              checked={executable}
              onChange={(e) => setExecutable(e.target.checked)}
              className="accent-[#34f5a8]"
            />
            chmod +x
          </label>
        </div>

        <label htmlFor="script-content" className="sr-only">Script source code</label>
        <textarea
          id="script-content"
          rows={9}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          spellCheck={false}
          className="w-full p-2.5 text-xs leading-relaxed font-mono-term bg-[#070b0e] text-[#cde0da] border border-[#22353d] rounded focus:border-[#34f5a8] focus:outline-none resize-y"
        />
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleSave}
          className="flex items-center gap-1.5 px-3 py-2 text-xs bg-[#121e25] text-[#d8e7e2] border border-[#28404b] rounded hover:border-[#34f5a8] hover:text-[#34f5a8] transition-colors cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" aria-hidden="true" />
          Save Script
        </button>
        <button
          type="button"
          onClick={handleRun}
          className="flex items-center gap-1.5 px-4 py-2 text-xs bg-[#34f5a8] text-[#070b0e] font-semibold rounded hover:bg-[#5df7ba] transition-colors cursor-pointer"
        >
          <Play className="w-3.5 h-3.5" aria-hidden="true" />
          Run in Terminal
        </button>
      </div>

      {notice && <p className="text-[11px] text-[#34f5a8]">{notice}</p>}
    </div>
  );
};
