import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { useStudio } from '../../context/StudioContext';

export const Toast: React.FC = () => {
  const { toast } = useStudio();

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: 28, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 z-[100] flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--ink)] px-5 py-3 text-sm font-medium text-[var(--bg)] shadow-2xl md:bottom-8"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent)]" />
          <span className="whitespace-nowrap">{toast.message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
