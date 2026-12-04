import React from 'react';
import { MAX_DROPPED_FILE_MIB, MAX_TEXT_LENGTH, preventOversizedPaste, textLimitMessage } from '../utils/inputLimits';

interface TextInputAreaProps {
  id: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  showToast: (message: string) => void;

  // Optional drag-and-drop
  enableDragDrop?: boolean;
  isDragActive?: boolean;
  onDragOver?: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragLeave?: () => void;
  onDrop?: (e: React.DragEvent<HTMLDivElement>) => void;

  rows?: number;
}

export const TextInputArea: React.FC<TextInputAreaProps> = ({
  id,
  value,
  placeholder,
  onChange,
  showToast,

  enableDragDrop = false,
  isDragActive = false,
  onDragOver,
  onDragLeave,
  onDrop,

  rows = 10,
}) => {
  return (
    <div>
      <div
        className={`rounded-xl ${enableDragDrop ? 'border-2 transition-colors' : 'border'} ${
          isDragActive ? 'border-blue-500 bg-blue-50/30' : 'border-slate-200'
        }`}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
      >
        <textarea
          id={id}
          value={value}
          placeholder={placeholder}
          maxLength={MAX_TEXT_LENGTH}
          aria-describedby={`${id}-limits`}
          onChange={(event) => {
            const nextValue = event.target.value;
            if (nextValue.length > MAX_TEXT_LENGTH) {
              showToast(textLimitMessage());
              return;
            }
            onChange(nextValue);
          }}
          onPaste={(event) => preventOversizedPaste(event, () => showToast(textLimitMessage()))}
          rows={rows}
          className="w-full bg-transparent p-4 font-mono text-sm text-slate-800 focus:outline-none resize-none"
        />
      </div>
      <p id={`${id}-limits`} className="mt-1.5 text-xs tabular-nums text-slate-600">
        {value.length.toLocaleString()} / {MAX_TEXT_LENGTH.toLocaleString()} characters
        {enableDragDrop && ` · File limit ${MAX_DROPPED_FILE_MIB} MiB`}
      </p>
    </div>
  );
};
