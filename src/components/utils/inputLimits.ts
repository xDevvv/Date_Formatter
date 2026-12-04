import type { ClipboardEvent } from 'react';

export const MAX_TEXT_LENGTH = 50_000;
export const MAX_PATTERN_LENGTH = 64;
export const MAX_FORMATTED_LENGTH = 200_000;
export const MAX_DROPPED_FILE_MIB = 1;
export const MAX_DROPPED_FILE_BYTES = MAX_DROPPED_FILE_MIB * 1024 * 1024;

export function normalizeTextareaNewlines(text: string) {
  return text.replace(/\r\n?/g, '\n');
}

export function preventOversizedPaste(
  event: ClipboardEvent<HTMLInputElement | HTMLTextAreaElement>,
  onReject: () => void,
) {
  const { tagName, value, selectionStart, selectionEnd, maxLength } = event.currentTarget;
  const remaining = maxLength - value.length + (selectionEnd ?? 0) - (selectionStart ?? 0);
  const text = event.clipboardData.getData('text/plain');
  const pastedText = tagName === 'TEXTAREA' ? normalizeTextareaNewlines(text) : text;
  if (pastedText.length > remaining) {
    event.preventDefault();
    onReject();
  }
}

export function textLimitMessage() {
  return `Input is limited to ${MAX_TEXT_LENGTH.toLocaleString()} characters. Use a smaller batch.`;
}
