import { MAX_FORMATTED_LENGTH, MAX_PATTERN_LENGTH } from './inputLimits.ts';

const SEPARATORS = /[\s-]/g;

export function removeSpacesAndDashes(input: string): string {
  return input.split('\n').map(line => line.replace(SEPARATORS, '')).join('\n');
}

export function addSpacesAndDashes(input: string, pattern: string): { output: string } | { error: string } {
  if (pattern.length > MAX_PATTERN_LENGTH) {
    return { error: `Use a pattern of ${MAX_PATTERN_LENGTH} characters or fewer.` };
  }

  const slots = pattern.replace(/[ -]/g, '').length;
  if (!slots || /[^X -]/.test(pattern)) {
    return { error: 'Enter a pattern using X for each character, with spaces and dashes as separators.' };
  }

  const lines = input.split('\n');
  const formattedLines: string[] = [];
  let outputLength = lines.length - 1;
  for (const [index, line] of lines.entries()) {
    if (!line.trim()) {
      formattedLines.push('');
      continue;
    }

    const characters = Array.from(line.replace(SEPARATORS, ''));
    if (characters.length !== slots) {
      return { error: `Line ${index + 1} must have ${slots} characters to match the pattern. Found ${characters.length} after removing spaces and dashes.` };
    }

    let position = 0;
    const formattedLine = pattern.replace(/X/g, () => characters[position++]);
    outputLength += formattedLine.length;
    if (outputLength > MAX_FORMATTED_LENGTH) {
      return { error: `Formatted output exceeds ${MAX_FORMATTED_LENGTH.toLocaleString()} characters. Use a smaller batch or a shorter pattern.` };
    }
    formattedLines.push(formattedLine);
  }

  return { output: formattedLines.join('\n') };
}
