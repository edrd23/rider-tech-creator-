'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/button';
import { Home, GripVertical, PanelLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Project } from '@/lib/types';

interface ProjectSidebarProps {
    projectData: Project | null;
    sections: { id: string; label: string; icon: React.ElementType; }[];
    isSidebarCollapsed: boolean;
    setIsSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
    draggedSectionId: string | null;
    handleDragStart: (e: React.DragEvent, id: string) => void;
    handleDrop: (e: React.DragEvent, id: string) => void;
    handleDragOver: (e: React.DragEvent, id: string) => void;
    scrollToSection: (id: string) => void;
    onDashboardClick?: () => void;
    mobile?: boolean;
}

export const ProjectSidebar: React.FC<ProjectSidebarProps> = ({
    projectData,
    sections,
    isSidebarCollapsed,
    setIsSidebarCollapsed,
    draggedSectionId,
    handleDragStart,
    handleDrop,
    handleDragOver,
    scrollToSection,
    onDashboardClick,
    mobile = false
}) => {
    const router = useRouter();

    const handleHomeClick = () => {
        if (onDashboardClick) onDashboardClick();
        else router.push('/');
    };

    return (
        <aside className={cn("bg-background/80 backdrop-blur-xl flex flex-col transition-all duration-300 shadow-2xl", mobile ? "w-full h-full" : "fixed top-0 left-0 z-50 h-full border-r border-border/50", isSidebarCollapsed ? 'w-[80px]' : 'w-[250px]')}>
            <div className={cn("p-4 border-b border-border/50 flex items-center gap-3", isSidebarCollapsed ? 'justify-center' : 'justify-between')}>
                {!isSidebarCollapsed && (
                    <Button variant="ghost" className="p-0 h-auto hover:bg-transparent transition-transform hover:scale-105 active:scale-95 overflow-visible" onClick={handleHomeClick} title="Torna alla Dashboard">
                        <Logo className="h-48 w-48" />
                    </Button>
                )}
                <Button variant="ghost" size="icon" onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="h-10 w-10">
                  <PanelLeft className="h-6 w-6" />
                </Button>
            </div>
            <div className={cn('p-4 text-center', isSidebarCollapsed ? "py-4" : "py-2")}>
                <h1 className={cn("text-lg font-black truncate transition-opacity uppercase tracking-tighter", isSidebarCollapsed && "opacity-0 h-0")}>{projectData?.showInfo.artistName || 'Caricamento...'}</h1>
            </div>
      
          <nav className="flex-grow px-4 py-4" onDragOver={e => e.preventDefault()}>
            <p className={cn("px-3 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4", isSidebarCollapsed && "text-center")}>{isSidebarCollapsed ? 'NAV' : 'Sezioni Rider'}</p>
            <ul className="space-y-2">
              {sections.map(({ id, label, icon: Icon }) => (
                <li
                  key={id}
                  onDragOver={(e) => handleDragOver(e, id)}
                  onDrop={(e) => handleDrop(e, id)}
                  className={cn(
                    "group/item rounded-xl relative flex items-center text-base text-muted-foreground transition-all hover:bg-muted/50",
                    draggedSectionId === id && "opacity-50 scale-95 grayscale",
                    isSidebarCollapsed ? 'justify-center' : 'justify-start'
                  )}
                >
                  <div
                    draggable
                    onDragStart={(e) => handleDragStart(e, id)}
                    className="p-2 cursor-grab active:cursor-grabbing text-muted-foreground/30 hover:text-muted-foreground/60 transition-colors"
                  >
                    <GripVertical className="h-5 w-5" />
                  </div>
                  <Button
                    variant="ghost"
                    className="w-full justify-start gap-3 hover:bg-transparent flex-grow font-bold text-sm tracking-tight"
                    onClick={() => scrollToSection(id)}
                    title={label}
                  >
                    <Icon size={22} className="text-primary/80" />
                    {!isSidebarCollapsed && <span>{label}</span>}
                  </Button>
                </li>
              ))}
            </ul>
          </nav>
          <div className="p-4 mt-auto border-t border-border/50 bg-background/50">
             <Button variant="outline" onClick={handleHomeClick} className="w-full font-black shadow-sm h-11 tracking-widest uppercase text-xs">
                <Home className={cn("h-4 w-4", !isSidebarCollapsed && "mr-2")} />
                {!isSidebarCollapsed && 'Dashboard'}
            </Button>
          </div>
        </aside>
      );
}
