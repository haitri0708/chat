import React from 'react';
import ReactMarkdown from 'react-markdown';

interface MarkdownRendererProps {
  content: string;
}

// Since we cannot easily import syntax highlighters without a package.json in this environment,
// we will use a basic configuration for ReactMarkdown that maps common elements to Tailwind styles.
const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  return (
    <div className="markdown-body text-sm md:text-base leading-relaxed break-words">
      <ReactMarkdown
        components={{
          a: ({ node, ...props }) => <a {...props} className="text-blue-400 hover:underline" target="_blank" rel="noopener noreferrer" />,
          h1: ({ node, ...props }) => <h1 {...props} className="text-2xl font-bold mb-4 mt-2" />,
          h2: ({ node, ...props }) => <h2 {...props} className="text-xl font-bold mb-3 mt-2" />,
          h3: ({ node, ...props }) => <h3 {...props} className="text-lg font-bold mb-2 mt-2" />,
          strong: ({ node, ...props }) => <strong {...props} className="font-semibold text-white" />,
          blockquote: ({ node, ...props }) => <blockquote {...props} className="border-l-4 border-gray-600 pl-4 italic my-2 text-gray-400" />,
          code: ({ node, inline, className, children, ...props }: any) => {
             // Basic inline code vs block code distinction
             const match = /language-(\w+)/.exec(className || '')
             return !inline ? (
               <div className="relative group">
                 <pre className="overflow-x-auto p-2 bg-gray-900 rounded border border-gray-800 my-2">
                   <code className={className} {...props}>
                     {children}
                   </code>
                 </pre>
               </div>
             ) : (
               <code className="bg-gray-800 px-1 py-0.5 rounded text-sm text-pink-300 font-mono" {...props}>
                 {children}
               </code>
             )
          },
          table: ({node, ...props}) => <div className="overflow-x-auto my-4"><table className="min-w-full divide-y divide-gray-700 border border-gray-700" {...props} /></div>,
          th: ({node, ...props}) => <th className="px-3 py-2 bg-gray-800 text-left text-xs font-medium text-gray-300 uppercase tracking-wider" {...props} />,
          td: ({node, ...props}) => <td className="px-3 py-2 whitespace-nowrap border-t border-gray-700" {...props} />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer;