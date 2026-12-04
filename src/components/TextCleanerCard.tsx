import { StatusFooter } from './common/StatusFooter';
import { InputToolbar } from './common/InputToolbar';
import { OutputArea } from './common/OutputArea';
import React, { useState, useMemo } from 'react';
import { TextInputArea } from './common/TextInputArea';
import { Button } from './ui/button';
import { addSpacesAndDashes, removeSpacesAndDashes } from './utils/formatSpacesAndDashes';
import {
  MAX_DROPPED_FILE_BYTES,
  MAX_DROPPED_FILE_MIB,
  MAX_FORMATTED_LENGTH,
  MAX_PATTERN_LENGTH,
  MAX_TEXT_LENGTH,
  preventOversizedPaste,
  textLimitMessage,
} from './utils/inputLimits';

interface TextCleanerCardProps {
  showToast: (msg: string) => void;
}

const DEFAULT_PATTERN = 'XXXX XXXXXXX-X';

export const TextCleanerCard: React.FC<TextCleanerCardProps> = ({ showToast }) => {
  const [textInput, setTextInput] = useState('');
  const [textOutput, setTextOutput] = useState('');
  const [mode, setMode] = useState<'remove' | 'add'>('remove');
  const [pattern, setPattern] = useState(DEFAULT_PATTERN);
  const [error, setError] = useState('');
  const [isTextDragActive, setIsTextDragActive] = useState(false);

  const isAddMode = mode === 'add';
  const actionLabel = isAddMode ? 'Add Spaces & Dashes' : 'Remove Spaces & Dashes';

  const textProcessedLines = useMemo(() => {
    if (!textOutput) return null;

    return textOutput
      .split('\n')
      .filter(line => line.trim())
      .length;
  }, [textOutput]);
  const handleTextProcess = () => {
    if (!textInput.trim()) return;

    if (!isAddMode) {
      setTextOutput(removeSpacesAndDashes(textInput));
      return;
    }

    const result = addSpacesAndDashes(textInput, pattern);
    if ('error' in result) {
      setError(result.error);
      setTextOutput('');
      return;
    }

    setError('');
    setTextOutput(result.output);
  };

  const clearResult = () => {
    setTextOutput('');
    setError('');
  };

  const handleInputChange = (value: string) => {
    setTextInput(value);
    clearResult();
  };

  const handleClear = () => {
    setTextInput('');
    clearResult();
  };

  const handleCopy = async () => {
    try {
      if (!textOutput) return;
      await navigator.clipboard.writeText(textOutput);
      showToast(isAddMode ? '✓ Copied formatted text to clipboard!' : '✓ Copied cleaned text to clipboard!');
    } catch {
      showToast('Unable to write to clipboard');
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const target = event.target;
    if (
      (event.ctrlKey || event.metaKey) && event.key === 'Enter' &&
      target instanceof HTMLElement &&
      (target.id === 'text-input-area' || target.id === 'spaces-and-dashes-pattern')
    ) {
      event.preventDefault();
      handleTextProcess();
    }
  };

  const lineCount = useMemo(
    () => textInput.split('\n').filter(line => line.trim()).length,
    [textInput]
  );

  const handleDragOver = (
    e: React.DragEvent<HTMLDivElement>
  ) => {
    e.preventDefault();
    setIsTextDragActive(true);
  };

  const handleDragLeave = () => {
    setIsTextDragActive(false);
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsTextDragActive(false);
    const file = e.dataTransfer.files[0];
    if (!file) return;
    if (file.size > MAX_DROPPED_FILE_BYTES) {
      showToast(`Choose a file that is ${MAX_DROPPED_FILE_MIB} MiB or smaller.`);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      if (reader.result.length > MAX_TEXT_LENGTH) {
        showToast(textLimitMessage());
        return;
      }
      handleInputChange(reader.result);
    };
    reader.onerror = () => showToast('Unable to read the dropped file.');
    reader.readAsText(file);
  };
  
  return (
    <section
      className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between transition-all hover:shadow-md"
      onKeyDown={handleKeyDown}
    >
      <div>
        <div className="flex flex-col gap-1 mb-6">
          <h2 className="text-xl font-semibold text-slate-900">
            Spaces & Dashes
          </h2>

          <p className="text-xs text-slate-500 leading-relaxed">
            Add or remove spaces and dashes in IDs, document numbers, and product codes.
          </p>
        </div>

        <fieldset className="mb-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-700">
          <legend className="sr-only">Formatting mode</legend>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="spaces-and-dashes-mode"
              checked={!isAddMode}
              onChange={() => {
                setMode('remove');
                clearResult();
              }}
            />
            Remove
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="spaces-and-dashes-mode"
              checked={isAddMode}
              onChange={() => {
                setMode('add');
                clearResult();
              }}
            />
            Add
          </label>
        </fieldset>

        {isAddMode && (
          <div className="mb-4 flex flex-col gap-1.5">
            <label htmlFor="spaces-and-dashes-pattern" className="text-sm font-medium text-slate-700">
              Pattern
            </label>
            <input
              id="spaces-and-dashes-pattern"
              aria-describedby="spaces-and-dashes-pattern-help"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm text-slate-800"
              value={pattern}
              maxLength={MAX_PATTERN_LENGTH}
              spellCheck={false}
              onPaste={(event) => preventOversizedPaste(event, () => {
                showToast(`Use a pattern of ${MAX_PATTERN_LENGTH} characters or fewer.`);
              })}
              onChange={(event) => {
                setPattern(event.target.value);
                clearResult();
              }}
            />
            <p id="spaces-and-dashes-pattern-help" className="text-xs text-slate-600">
              Use one <code>X</code> per character. Put spaces and dashes where you want them.
              {' '}Pattern limit {MAX_PATTERN_LENGTH} characters. Output limit {MAX_FORMATTED_LENGTH.toLocaleString()} characters.
            </p>
          </div>
        )}

        <InputToolbar
          lineCount={lineCount}
          onPaste={handleInputChange}
          showToast={showToast}
          onClear={handleClear}
          disableClear={!textInput}
        />

        <TextInputArea
          id="text-input-area"
          value={textInput}
          placeholder={isAddMode ? 'Example: PASU9099201221' : 'Example: PASU 9099-2012-21'}
          onChange={handleInputChange}
          showToast={showToast}
          enableDragDrop
          isDragActive={isTextDragActive}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        />

        <Button
          type="button"
          className="mt-4 h-auto w-full rounded-xl bg-blue-600 py-2.5 text-white hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-500"
          disabled={!textInput}
          onClick={handleTextProcess}
        >
          {actionLabel}
        </Button>

        {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}

        <OutputArea
          title={isAddMode ? 'Formatted Output' : 'Cleaned Output'}
          value={textOutput}
          onCopy={handleCopy}
        />
      </div>

      <StatusFooter
        show={textProcessedLines !== null && !!textInput}
        message={`✓ ${textProcessedLines} lines processed successfully`}
      />
    </section>
  );
};
