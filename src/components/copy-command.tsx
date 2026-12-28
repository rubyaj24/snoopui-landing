'use client';
import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export function CopyCommand({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  };
  return (
    <button type="button" className="btn font-mono text-[.9375rem]" onClick={copy} aria-label={`Copy ${command}`}>
      {copied ? <Check size={16} /> : <Copy size={16} />}
      {command}
    </button>
  );
}
