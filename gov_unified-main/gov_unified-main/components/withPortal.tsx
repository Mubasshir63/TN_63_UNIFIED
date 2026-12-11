import React from 'react';
import { createPortal } from 'react-dom';

/**
 * Renders a modal on top of everything (above the header and the bottom bar),
 * so pop-ups and full-screen panels never show the app chrome behind them.
 */
export function withPortal<P extends object>(Component: React.ComponentType<P>): React.FC<P> {
    const Wrapped: React.FC<P> = (props) =>
        createPortal(
            <div style={{ position: 'relative', zIndex: 1000 }}><Component {...props} /></div>,
            document.body
        );
    Wrapped.displayName = `Portal(${Component.displayName || Component.name || 'Modal'})`;
    return Wrapped;
}
