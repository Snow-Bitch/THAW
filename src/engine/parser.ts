import type {Choice, ContentBlock, Passage} from './types';

interface RawHeader {
  id: string;
  tags: string[];
}

function parsePassageHeader(line: string): RawHeader {
  const withoutColons = line.slice(2).trim();
  const tagMatch = withoutColons.match(/^(.*?)\s*\[([^\]]*)\]\s*$/);
  if (tagMatch) {
    return {
      id: tagMatch[1].trim(),
      tags: tagMatch[2]
        .split(/\s+/)
        .map((t) => t.trim())
        .filter(Boolean),
    };
  }
  return {
    id: withoutColons,
    tags: [],
  };
}

function parseChoiceLine(
  line: string,
  passageId: string,
  index: number,
): Choice | null {
  const trimmed = line.trim();
  const match = trimmed.match(/^\[\[(.+)\]\]$/);
  if (!match) return null;

  const inner = match[1];
  const segments = inner.split('|').map((s) => s.trim());
  const head = segments[0] ?? '';

  let label = head;
  let targetPassageId = head;

  const arrowIdx = head.indexOf('->');
  if (arrowIdx !== -1) {
    label = head.slice(0, arrowIdx).trim();
    targetPassageId = head.slice(arrowIdx + 2).trim();
  }

  const condition = segments[1] ? segments[1] : undefined;
  const effects = segments[2] ? segments[2] : undefined;
  const lockedHint = segments[3] ? segments[3] : undefined;

  return {
    id: `${passageId}__c${index}`,
    label,
    targetPassageId,
    condition,
    effects,
    lockedHint,
    showWhenLocked: Boolean(lockedHint),
  };
}

interface ConditionalFrame {
  branches: Array<{
    condition: string | null;
    blocks: ContentBlock[];
  }>;
  currentTextLines: string[];
}

function flushTextBuffer(lines: string[], targetBlocks: ContentBlock[]) {
  const joined = lines.join('\n').trim();
  lines.length = 0;
  if (joined.length > 0) {
    targetBlocks.push({type: 'text', content: joined});
  }
}

function parseBodyLines(lines: string[]): ContentBlock[] {
  const rootBlocks: ContentBlock[] = [];
  const stack: ConditionalFrame[] = [];
  const rootTextLines: string[] = [];

  const getCurrentBlocks = (): ContentBlock[] => {
    if (stack.length === 0) return rootBlocks;
    const top = stack[stack.length - 1];
    return top.branches[top.branches.length - 1].blocks;
  };

  const getCurrentTextLines = (): string[] => {
    if (stack.length === 0) return rootTextLines;
    return stack[stack.length - 1].currentTextLines;
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    const ifMatch = trimmed.match(/^<<if\s+(.+)>>$/);
    if (ifMatch) {
      flushTextBuffer(getCurrentTextLines(), getCurrentBlocks());
      stack.push({
        branches: [{condition: ifMatch[1].trim(), blocks: []}],
        currentTextLines: [],
      });
      continue;
    }

    const elseifMatch = trimmed.match(/^<<(?:elseif|elif)\s+(.+)>>$/);
    if (elseifMatch && stack.length > 0) {
      const top = stack[stack.length - 1];
      flushTextBuffer(top.currentTextLines, top.branches[top.branches.length - 1].blocks);
      top.branches.push({condition: elseifMatch[1].trim(), blocks: []});
      continue;
    }

    if (trimmed === '<<else>>' && stack.length > 0) {
      const top = stack[stack.length - 1];
      flushTextBuffer(top.currentTextLines, top.branches[top.branches.length - 1].blocks);
      top.branches.push({condition: null, blocks: []});
      continue;
    }

    if (trimmed === '<</if>>' && stack.length > 0) {
      const finished = stack.pop()!;
      flushTextBuffer(
        finished.currentTextLines,
        finished.branches[finished.branches.length - 1].blocks,
      );
      getCurrentBlocks().push({
        type: 'conditional',
        branches: finished.branches,
      });
      continue;
    }

    getCurrentTextLines().push(rawLine);
  }

  // Flush remaining open frames safely
  while (stack.length > 0) {
    const finished = stack.pop()!;
    flushTextBuffer(
      finished.currentTextLines,
      finished.branches[finished.branches.length - 1].blocks,
    );
    getCurrentBlocks().push({
      type: 'conditional',
      branches: finished.branches,
    });
  }

  flushTextBuffer(rootTextLines, rootBlocks);
  return rootBlocks;
}

/**
 * Parses a Twine-inspired `.twee` story string into a dictionary of Passages.
 */
export function parseTweeStory(source: string): Record<string, Passage> {
  const passages: Record<string, Passage> = {};
  const lines = source.replace(/\r\n/g, '\n').split('\n');

  let currentHeader: RawHeader | null = null;
  let currentLines: string[] = [];

  const finalizeCurrent = () => {
    if (!currentHeader) return;
    let title = currentHeader.id;
    let location: string | undefined;
    let locationId: string | undefined;
    let mode: Passage['mode'] | undefined;
    let sceneImage: string | undefined;
    let onEnter: string | undefined;
    let inputPrompt: Passage['inputPrompt'] | undefined;

    const bodyLines: string[] = [];
    const choices: Choice[] = [];
    let readingMetadata = true;

    for (const line of currentLines) {
      const trimmed = line.trim();

      // @input: fieldName -> nextPassageId | optional placeholder | optional button label
      // Allowed either in top metadata or at the bottom of the passage body
      if (trimmed.startsWith('@input:')) {
        const rest = trimmed.slice(7).trim();
        const parts = rest.split('|').map((s) => s.trim());
        const head = parts[0] ?? '';
        const arrowIdx = head.indexOf('->');
        if (arrowIdx !== -1) {
          const field = head.slice(0, arrowIdx).trim();
          const nextPassageId = head.slice(arrowIdx + 2).trim();
          inputPrompt = {
            field,
            nextPassageId,
            placeholder: parts[1] || 'Enter your first name…',
            buttonLabel: parts[2] || 'Confirm',
          };
        }
        continue;
      }

      if (readingMetadata && trimmed.startsWith('@')) {
        if (trimmed.startsWith('@title:')) {
          title = trimmed.slice(7).trim();
          continue;
        }
        if (trimmed.startsWith('@location:')) {
          location = trimmed.slice(10).trim();
          continue;
        }
        if (trimmed.startsWith('@locationId:')) {
          locationId = trimmed.slice(12).trim();
          continue;
        }
        if (trimmed.startsWith('@mode:')) {
          const rawMode = trimmed.slice(6).trim().toLowerCase();
          if (rawMode === 'hub' || rawMode === 'scene') {
            mode = rawMode;
          }
          continue;
        }
        if (trimmed.startsWith('@image:')) {
          sceneImage = trimmed.slice(7).trim();
          continue;
        }
        if (trimmed.startsWith('@onEnter:')) {
          onEnter = trimmed.slice(9).trim();
          continue;
        }
      }

      if (trimmed.length > 0) {
        readingMetadata = false;
      }

      if (trimmed.startsWith('[[') && trimmed.endsWith(']]')) {
        const choice = parseChoiceLine(trimmed, currentHeader.id, choices.length);
        if (choice) {
          choices.push(choice);
          continue;
        }
      }

      bodyLines.push(line);
    }

    const blocks = parseBodyLines(bodyLines);
    passages[currentHeader.id] = {
      id: currentHeader.id,
      title,
      location,
      locationId,
      mode,
      sceneImage,
      tags: currentHeader.tags,
      onEnter,
      inputPrompt,
      blocks,
      choices,
    };
  };

  for (const line of lines) {
    if (line.startsWith('::')) {
      finalizeCurrent();
      currentHeader = parsePassageHeader(line);
      currentLines = [];
    } else if (currentHeader) {
      currentLines.push(line);
    }
  }
  finalizeCurrent();

  return passages;
}
