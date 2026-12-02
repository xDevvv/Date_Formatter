const SEPARATORS = /[\s-]/g;

export function removeSpacesAndDashes(input: string): string {
  return input.split('\n').map(line => line.replace(SEPARATORS, '')).join('\n');
}

export function addSpacesAndDashes(input: string, pattern: string): { output: string } | { error: string } {
  const slots = pattern.replace(/[ -]/g, '').length;
  if (!slots || /[^X -]/.test(pattern)) {
    return { error: 'Enter a pattern using X for each character, with spaces and dashes as separators.' };
  }

  const formattedLines: string[] = [];
  for (const [index, line] of input.split('\n').entries()) {
    if (!line.trim()) {
      formattedLines.push('');
      continue;
    }

    const characters = Array.from(line.replace(SEPARATORS, ''));
    if (characters.length !== slots) {
      return { error: `Line ${index + 1} must have ${slots} characters to match the pattern. Found ${characters.length} after removing spaces and dashes.` };
    }

    let position = 0;
    formattedLines.push(pattern.replace(/X/g, () => characters[position++]));
  }

  return { output: formattedLines.join('\n') };
}
