import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import PhygitalModel from './components/PhygitalModel';
import CatalogSection from './components/CatalogSection';
import VerifyPartnerSection from './components/VerifyPartnerSection';
import ReserveModal from './components/ReserveModal';
import Footer from './components/Footer';

export default function App() {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [prefilledBatchCode, setPrefilledBatchCode] = useState('');
  const [preferredRole, setPreferredRole] = useState(
    'Village Micro-Franchise Applicant'
  );
  const [roleSignal, setRoleSignal] = useState(0);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenFranchiseForm = () => {
    setPreferredRole('Village Micro-Franchise Applicant');
    setRoleSignal((n) => n + 1);
    scrollToSection('verify-partner');
  };

  const handleVerifyCode = (code) => {
    setPrefilledBatchCode(code);
    scrollToSection('verify-partner');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#111827]">
      <Navbar onApplyFranchise={handleOpenFranchiseForm} />

      <main className="flex-1">
        <Hero
          onBecomeEntrepreneur={handleOpenFranchiseForm}
          onQuickVerify={handleVerifyCode}
        />
        <PhygitalModel />
        <CatalogSection
          onReserveProduct={(product) => setSelectedProduct(product)}
          onVerifyCode={handleVerifyCode}
        />
        <VerifyPartnerSection
          prefilledBatchCode={prefilledBatchCode}
          onClearPrefilledBatch={() => setPrefilledBatchCode('')}
          preferredRole={preferredRole}
          roleSignal={roleSignal}
        />
      </main>

      <Footer />

      <ReserveModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
