import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Check, Copy } from 'lucide-react';

const CodeBlock = ({ language, value }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="code-block-wrapper">
      <div className="code-block-header">
        <span>{language || 'text'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="code-copy-btn"
          title="Copy snippet"
        >
          {copied ? (
            <>
              <Check size={12} color="#34d399" />
              <span style={{ color: '#34d399' }}>Copied</span>
            </>
          ) : (
            <>
              <Copy size={12} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <SyntaxHighlighter
        language={language || 'text'}
        style={vscDarkPlus}
        customStyle={{
          margin: 0,
          padding: '1.25rem',
          backgroundColor: '#090e1a',
          fontSize: '0.88rem',
          fontFamily: 'var(--font-mono)',
          lineHeight: '1.6',
          borderRadius: 0,
        }}
        showLineNumbers={value.split('\n').length > 4}
        lineNumberStyle={{
          color: '#3b4963',
          paddingRight: '1rem',
          fontSize: '0.78rem',
        }}
      >
        {value}
      </SyntaxHighlighter>
    </div>
  );
};

const MarkdownPreview = ({ content }) => {
  if (!content || !content.trim()) {
    return (
      <div style={{ color: 'var(--ink-faint)', fontStyle: 'italic', padding: '2rem 0' }}>
        Nothing to preview yet. Start writing Markdown...
      </div>
    );
  }

  return (
    <div className="prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ node, inline, className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            const codeString = String(children).replace(/\n$/, '');

            if (!inline && match) {
              return (
                <CodeBlock
                  language={match[1]}
                  value={codeString}
                />
              );
            }

            if (!inline && codeString.includes('\n')) {
              return (
                <CodeBlock
                  language="text"
                  value={codeString}
                />
              );
            }

            return (
              <code className={className} {...props}>
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownPreview;
