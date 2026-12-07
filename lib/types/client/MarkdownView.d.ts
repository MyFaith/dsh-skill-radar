import React from 'react';
export interface MarkdownViewProps {
    content: string;
    onOpenRelativeLink?: (relPath: string) => void;
    resolveRelativeHref?: (relPath: string) => string | undefined;
}
export declare function MarkdownView({ content, onOpenRelativeLink, resolveRelativeHref }: MarkdownViewProps): React.JSX.Element;
//# sourceMappingURL=MarkdownView.d.ts.map