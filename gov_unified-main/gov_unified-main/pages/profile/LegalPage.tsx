import React from 'react';
import ServicePageLayout from '../services/ServicePageLayout';
import LegalContent from '../../components/LegalContent';
import { useTranslation } from '../../hooks/useTranslation';
import { legalDoc, type LegalKind } from '../../data/legalText';

const LegalPage: React.FC<{ kind: LegalKind; onBack: () => void }> = ({ kind, onBack }) => {
    const { language } = useTranslation();
    const doc = legalDoc(kind, language);
    return (
        <ServicePageLayout title={doc.title} subtitle="Unified" onBack={onBack}>
            <LegalContent kind={kind} />
        </ServicePageLayout>
    );
};
export default LegalPage;
