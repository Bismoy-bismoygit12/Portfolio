import React, { useEffect, useRef, useState } from 'react';

interface ListTextFieldProps {
  items: string[];
  separator: ',' | '\n';
  onChange: (next: string[]) => void;
  className?: string;
  multiline?: boolean;
  rows?: number;
}

function parse(text: string, separator: string): string[] {
  return text
    .split(separator)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Text input for a list of strings. It keeps the raw text while typing, so a
 * trailing comma, space or new line is not stripped before the next item is typed.
 */
export const ListTextField: React.FC<ListTextFieldProps> = ({
  items,
  separator,
  onChange,
  className,
  multiline = false,
  rows = 3,
}) => {
  const joiner = separator === ',' ? ', ' : '\n';
  const [text, setText] = useState(() => items.join(joiner));
  const lastEmitted = useRef(items);

  // Follow changes made elsewhere (reorder, discard, reload) but not our own edits
  useEffect(() => {
    if (items !== lastEmitted.current) {
      lastEmitted.current = items;
      setText(items.join(joiner));
    }
  }, [items, joiner]);

  const handleChange = (value: string) => {
    setText(value);
    const next = parse(value, separator);
    lastEmitted.current = next;
    onChange(next);
  };

  const handleBlur = () => setText(parse(text, separator).join(joiner));

  return multiline ? (
    <textarea
      rows={rows}
      className={className}
      value={text}
      onChange={(e) => handleChange(e.target.value)}
      onBlur={handleBlur}
    />
  ) : (
    <input
      className={className}
      value={text}
      onChange={(e) => handleChange(e.target.value)}
      onBlur={handleBlur}
    />
  );
};
