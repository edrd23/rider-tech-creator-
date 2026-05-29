'use client';

import { cn } from '@/lib/utils';
import React from 'react';
import { motion } from 'framer-motion';

interface SectionShellProps {
  id: string;
  children: React.ReactNode;
  onDragStart: (e: React.DragEvent, id: string) => void;
  onDrop: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent, id: string) => void;
  isDragOver: boolean;
}

const SectionShell: React.FC<SectionShellProps> = ({
  id,
  children,
  onDragStart,
  onDrop,
  onDragOver,
  isDragOver,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      id={id}
      className={cn(
        "relative group/section transition-all scroll-mt-24",
        isDragOver && 'bg-primary/5 rounded-lg'
      )}
    >
      {children}
    </motion.div>
  );
};

export default SectionShell;
