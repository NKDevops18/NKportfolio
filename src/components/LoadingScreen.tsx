import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function LoadingScreen() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 1100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.5, ease: 'easeOut' } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0B0B0B] text-[#FFFFFF]"
          aria-label="Loading portfolio"
        >
          <motion.div
            animate={{ rotateY: [0, 360] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="w-16 h-16 rounded-xl border-2 border-[#FFFFFF] bg-[#1A1A1A] flex items-center justify-center shadow-lg mb-5"
          >
            <span className="font-mono text-xl font-bold text-[#FFFFFF]">NK</span>
          </motion.div>
          <p className="font-heading text-sm tracking-[0.22em] uppercase font-semibold text-[#FFFFFF]">
            NITHISH KUMAR J.
          </p>
          <p className="font-mono text-xs text-[#6B6B6B] mt-2">
            Preparing Your Experience...
          </p>
          <div className="mt-5 w-40 h-0.5 bg-[#333333] overflow-hidden rounded-full">
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: '100%' }}
              transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}
              className="h-full w-1/2 bg-[#FFFFFF]"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
