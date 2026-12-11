import React from 'react';
import { useTranslation } from '../hooks/useTranslation';
import { legalDoc, type LegalKind } from '../data/legalText';

/** The text of the Privacy Policy or the Terms, in the app language. */
const LegalContent: React.FC<{ kind: LegalKind }> = ({ kind }) => {
    const { language } = useTranslation();
    const doc = legalDoc(kind, language);
    return (
        <article className="space-y-5 text-ink-800">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">{doc.updated}</p>
            <p className="text-sm leading-relaxed text-gray-700">{doc.intro}</p>
            {doc.sections.map(s => (
                <section key={s.h}>
                    <h3 className="font-black text-gray-900 text-sm mb-1.5">{s.h}</h3>
                    <ul className="space-y-1.5">
                        {s.p.map((line, i) => (
                            <li key={i} className="text-sm leading-relaxed text-gray-600 flex gap-2"><span aria-hidden className="text-crimson-600 mt-0.5">•</span><span>{line}</span></li>
                        ))}
                    </ul>
                </section>
            ))}
        </article>
    );
};

/** Slide-up sheet used from the sign-in screen (no navigation needed). */
export const LegalSheet: React.FC<{ kind: LegalKind | null; onClose: () => void }> = ({ kind, onClose }) => {
    const { language } = useTranslation();
    if (!kind) return null;
    return (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/50" onClick={onClose} role="dialog" aria-modal="true">
            <div className="bg-white w-full max-w-lg max-h-[85dvh] rounded-t-3xl flex flex-col animate-fadeInUp" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                    <h2 className="font-black text-lg text-gray-900">{legalDoc(kind, language).title}</h2>
                    <button onClick={onClose} aria-label="Close" className="text-2xl leading-none px-2 text-gray-500">&times;</button>
                </div>
                <div className="overflow-y-auto p-5"><LegalContent kind={kind} /></div>
            </div>
        </div>
    );
};

export default LegalContent;
