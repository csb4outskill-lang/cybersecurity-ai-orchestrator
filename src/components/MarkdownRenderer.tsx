import React from 'react';

interface MarkdownRendererProps {
  content: string;
}

export default function MarkdownRenderer({ content }: MarkdownRendererProps) {
  if (!content) return null;

  // Split content by lines and parse simple headings, lists, code blocks, and bold elements.
  const lines = content.split('\n');
  let inCodeBlock = false;
  let codeBlockContent: string[] = [];
  let codeLang = '';

  const elements: React.ReactNode[] = [];

  for (let i = 0; i < lines.length; i++) {
    const originalLine = lines[i];
    const trimmed = originalLine.trim();

    // Code block starting/ending
    if (trimmed.startsWith('```')) {
      if (inCodeBlock) {
        // End code block
        const parsedCode = codeBlockContent.join('\n');
        elements.push(
          <div key={`code-${i}`} className="my-4 rounded-lg bg-slate-950 font-mono text-sm leading-relaxed p-4 border border-slate-800 text-emerald-400 overflow-x-auto relative group">
            <div className="absolute top-2 right-2 text-[10px] text-slate-500 uppercase tracking-wider font-semibold pointer-events-none">
              {codeLang || 'code'}
            </div>
            <pre className="whitespace-pre">{parsedCode}</pre>
          </div>
        );
        inCodeBlock = false;
        codeBlockContent = [];
        codeLang = '';
      } else {
        // Start code block
        inCodeBlock = true;
        codeLang = trimmed.slice(3).trim();
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockContent.push(originalLine);
      continue;
    }

    // Paragraph empty lines
    if (trimmed === '') {
      elements.push(<div key={`spacer-${i}`} className="h-2" />);
      continue;
    }

    // Headers
    if (trimmed.startsWith('#')) {
      const match = trimmed.match(/^(#{1,6})\s+(.*)$/);
      if (match) {
        const level = match[1].length;
        const text = parseInlineStyles(match[2]);
        if (level === 1) {
          elements.push(
            <h1 key={`h1-${i}`} className="text-xl font-bold text-slate-100 tracking-tight mt-6 mb-3 border-b border-slate-800 pb-1">
              {text}
            </h1>
          );
        } else if (level === 2) {
          elements.push(
            <h2 key={`h2-${i}`} className="text-lg font-semibold text-slate-100 mt-5 mb-2.5 pb-1 flex items-center gap-2">
              {text}
            </h2>
          );
        } else {
          elements.push(
            <h3 key={`h3-${i}`} className="text-base font-medium text-slate-200 mt-4 mb-2">
              {text}
            </h3>
          );
        }
        continue;
      }
    }

    // List item
    if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
      const text = parseInlineStyles(trimmed.slice(2));
      elements.push(
        <li key={`li-${i}`} className="ml-4 list-disc text-sm text-slate-300 mb-1.5 leading-relaxed pl-1">
          {text}
        </li>
      );
      continue;
    }

    // Numbered list item
    if (/^\d+\.\s+/.test(trimmed)) {
      const dotIndex = trimmed.indexOf('.');
      const text = parseInlineStyles(trimmed.slice(dotIndex + 1).trim());
      elements.push(
        <li key={`li-num-${i}`} className="ml-4 list-decimal text-sm text-slate-300 mb-1.5 leading-relaxed pl-1">
          {text}
        </li>
      );
      continue;
    }

    // Default regular paragraph
    elements.push(
      <p key={`p-${i}`} className="text-sm text-slate-300 leading-relaxed mb-2.5">
        {parseInlineStyles(originalLine)}
      </p>
    );
  }

  return <div className="space-y-1">{elements}</div>;
}

// Helper to convert **text** to bold and `code` to inline code
function parseInlineStyles(text: string): React.ReactNode[] {
  // Regex parsing blocks of bold and code
  const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={`bold-${index}`} className="font-semibold text-slate-100">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={`code-${index}`} className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-xs text-rose-400">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}
