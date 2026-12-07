import React from 'react';
import { Clipboard, Trash2 } from 'lucide-react';
import { MAX_TEXT_LENGTH, normalizeTextareaNewlines, textLimitMessage } from '../utils/inputLimits';

interface InputToolbarProps {
  lineCount: number;
  onPaste: (text: string) => void;
  showToast: (message: string) => void;
  onClear: () => void;
  disableClear: boolean;
}

export const InputToolbar: React.FC<InputToolbarProps> = ({
  lineCount,
  onPaste,
  showToast,
  onClear,
  disableClear,
}) => {
  const handlePaste = async () => {
    try {
      const text = normalizeTextareaNewlines(await navigator.clipboard.readText());
      if (text.length > MAX_TEXT_LENGTH) {
        showToast(textLimitMessage());
        return;
      }
      onPaste(text);
    } catch {
      showToast('Unable to read from clipboard.');
    }
  };

  return (
    <div className="flex items-center justify-between mb-2 text-xs">
      <div className="flex items-center gap-2">
        <span className="font-semibold uppercase tracking-wider text-slate-400">
          Input
        </span>

        <span className="px-2 py-0.5 rounded-full bg-slate-100 font-mono text-slate-600">
          Lines: {lineCount}
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          onClick={handlePaste}
          className="flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 hover:bg-slate-50 font-medium text-slate-600 transition-all"
        >
          <Clipboard size={12} />
          Paste
        </button>

        <button
          onClick={onClear}
          disabled={disableClear}
          className="flex items-center gap-1 px-2.5 py-1 text-red-600 hover:bg-red-50 font-medium transition-all disabled:opacity-45"
        >
          <Trash2 size={12} />
          Clear
        </button>
      </div>
    </div>
  );
};
