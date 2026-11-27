import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AppShell } from '@/src/components/layout/AppShell';
import { ProfileModal } from '@/src/components/modals/ProfileModal';
import { TransactionModal } from '@/src/components/modals/TransactionModal';
import { SplashScreen } from '@/src/components/SplashScreen';
import { OfflineIndicator } from '@/src/components/ui/OfflineIndicator';
import { SuccessPopupModal } from '@/src/components/ui/SuccessPopupModal';
import { ToastContainer } from '@/src/components/ui/ToastContainer';
import { FinanceProvider } from '@/src/context/FinanceContext';
import { usePrefersReducedMotion } from '@/src/hooks/useCountUp';
import { DashboardPage } from '@/src/pages/DashboardPage';
import { DebtsBillsPage } from '@/src/pages/DebtsBillsPage';
import { ReportsPage } from '@/src/pages/ReportsPage';
import { SavingsWalletsPage } from '@/src/pages/SavingsWalletsPage';
import { SettingsPage } from '@/src/pages/SettingsPage';
import { TransactionsPage } from '@/src/pages/TransactionsPage';
import { PageId, Transaksi } from '@/src/types/finance';

function MMoneyWorkspace() {
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [trxModalOpen, setTrxModalOpen] = useState(false);
  const [editingTrx, setEditingTrx] = useState<Transaksi | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  const handleOpenNewTransaction = () => {
    setEditingTrx(null);
    setTrxModalOpen(true);
  };

  const handleEditTransaction = (trx: Transaksi) => {
    setEditingTrx(trx);
    setTrxModalOpen(true);
  };

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <>
      <SplashScreen />
      <OfflineIndicator />
      <ToastContainer />
      <SuccessPopupModal />

      <AppShell
        activePage={activePage}
        onNavigate={handleNavigate}
        onOpenNewTransaction={handleOpenNewTransaction}
        onOpenProfile={() => setProfileModalOpen(true)}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activePage}
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            {activePage === 'dashboard' && (
              <DashboardPage
                onNavigate={handleNavigate}
                onOpenNewTransaction={handleOpenNewTransaction}
                onEditTransaction={handleEditTransaction}
                onOpenProfile={() => setProfileModalOpen(true)}
              />
            )}
            {activePage === 'transaksi' && (
              <TransactionsPage
                onOpenNewTransaction={handleOpenNewTransaction}
                onEditTransaction={handleEditTransaction}
              />
            )}
            {activePage === 'tabungan-dompet' && <SavingsWalletsPage />}
            {activePage === 'utang-tagihan' && <DebtsBillsPage />}
            {activePage === 'laporan' && <ReportsPage />}
            {activePage === 'pengaturan' && (
              <SettingsPage onOpenProfile={() => setProfileModalOpen(true)} />
            )}
          </motion.div>
        </AnimatePresence>
      </AppShell>

      <TransactionModal
        open={trxModalOpen}
        onClose={() => {
          setTrxModalOpen(false);
          setEditingTrx(null);
        }}
        editingTransaksi={editingTrx}
      />

      <ProfileModal
        open={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
      />
    </>
  );
}

export default function App() {
  return (
    <FinanceProvider>
      <MMoneyWorkspace />
    </FinanceProvider>
  );
}
