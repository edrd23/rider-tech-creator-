'use client';

import { cn } from '@/lib/utils';
import React from 'react';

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
    <div
      id={id}
      className={cn(
        "relative group/section transition-all scroll-mt-24",
        isDragOver && 'bg-primary/5 rounded-lg'
      )}
    >
      {children}
    </div>
  );
};

export default SectionShell;
