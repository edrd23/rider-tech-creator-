'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, Timestamp } from 'firebase/firestore';
import type { Project } from '@/lib/types';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';
import dynamic from 'next/dynamic';

import { Button } from '@/components/ui/button';
import { Eye, Loader2, User, Calendar, MapPin, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AppHeader } from '@/components/layout/AppHeader';
import { cn } from '@/lib/utils';

const RiderQuickView = dynamic(() => import('@/components/RiderQuickView'), {
    ssr: false,
    loading: () => (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
    ),
});

type SortKey = 'artistName' | 'showDate' | 'location';

const MyRidersPage = () => {
    const router = useRouter();
    const { user } = useUser();
    const firestore = useFirestore();
    const [selectedProject, setSelectedProject] = React.useState<Project | null>(null);
    const [sortConfig, setSortConfig] = React.useState<{ key: SortKey; direction: 'asc' | 'desc' } | null>({ key: 'showDate', direction: 'desc' });

    const projectsRef = useMemoFirebase(() =>
        user && firestore ? collection(firestore, `users/${user.uid}/projects`) : null,
        [user, firestore]
    );

    const { data: projects, isLoading: projectsLoading } = useCollection<Project>(projectsRef);

    const handleViewProject = (projectId: string) => {
        const project = projects?.find(p => p.id === projectId);
        if (project) {
            setSelectedProject(project);
        }
    };

    const getValidDate = (date: any): Date | null => {
        if (!date) return null;
        if (date instanceof Date) return date;
        if (date instanceof Timestamp) return date.toDate();
        if (typeof date === 'object' && date !== null && 'seconds' in date) {
            return new Timestamp((date as any).seconds, (date as any).nanoseconds).toDate();
        }
        return null;
    };

    const getFormattedDate = (date: Project['showInfo']['showDate']): string => {
        const eventDate = getValidDate(date);
        if (!eventDate) return 'N/D';
        return format(eventDate, 'd MMM yyyy', { locale: it });
    };

    const handleSort = (key: SortKey) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const sortedProjects = React.useMemo(() => {
        if (!projects) return [];
        const items = [...projects];
        if (sortConfig) {
            items.sort((a, b) => {
                let aVal: any;
                let bVal: any;

                if (sortConfig.key === 'showDate') {
                    aVal = getValidDate(a.showInfo?.showDate)?.getTime() || 0;
                    bVal = getValidDate(b.showInfo?.showDate)?.getTime() || 0;
                } else {
                    aVal = (a.showInfo?.[sortConfig.key as 'artistName' | 'location'] || '').toLowerCase();
                    bVal = (b.showInfo?.[sortConfig.key as 'artistName' | 'location'] || '').toLowerCase();
                }

                if (aVal < bVal) {
                    return sortConfig.direction === 'asc' ? -1 : 1;
                }
                if (aVal > bVal) {
                    return sortConfig.direction === 'asc' ? 1 : -1;
                }
                return 0;
            });
        }
        return items;
    }, [projects, sortConfig]);

    const SortIcon = ({ columnKey }: { columnKey: SortKey }) => {
        if (sortConfig?.key !== columnKey) return <ArrowUpDown className="ml-2 h-4 w-4 opacity-50" />;
        return sortConfig.direction === 'asc' ? <ArrowUp className="ml-2 h-4 w-4" /> : <ArrowDown className="ml-2 h-4 w-4" />;
    };

    return (
        <div className="relative min-h-screen bg-background">
            <AppHeader />
            <main className="pt-24 transition-all duration-300">
                <div className="p-8 max-w-7xl mx-auto">
                    <Card className="rounded-3xl border-2 shadow-xl overflow-hidden">
                        <CardHeader className="bg-muted/30 pb-8">
                            <CardTitle className="text-3xl font-black tracking-tight">I MIEI RIDER</CardTitle>
                            <CardDescription className="text-lg font-bold text-muted-foreground">
                                Archivio completo e gestione di tutti i rider tecnici creati.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader className="bg-muted/50">
                                    <TableRow className="border-b-2">
                                        <TableHead 
                                            className="cursor-pointer hover:text-primary transition-colors font-black uppercase text-[10px] tracking-widest py-4"
                                            onClick={() => handleSort('artistName')}
                                        >
                                            <div className="flex items-center">
                                                <User className="mr-2 h-4 w-4 text-primary" />
                                                Nome Artista / Show
                                                <SortIcon columnKey="artistName" />
                                            </div>
                                        </TableHead>
                                        <TableHead 
                                            className="cursor-pointer hover:text-primary transition-colors font-black uppercase text-[10px] tracking-widest py-4"
                                            onClick={() => handleSort('showDate')}
                                        >
                                            <div className="flex items-center">
                                                <Calendar className="mr-2 h-4 w-4 text-primary" />
                                                Data Evento
                                                <SortIcon columnKey="showDate" />
                                            </div>
                                        </TableHead>
                                        <TableHead 
                                            className="cursor-pointer hover:text-primary transition-colors font-black uppercase text-[10px] tracking-widest py-4"
                                            onClick={() => handleSort('location')}
                                        >
                                            <div className="flex items-center">
                                                <MapPin className="mr-2 h-4 w-4 text-primary" />
                                                Location
                                                <SortIcon columnKey="location" />
                                            </div>
                                        </TableHead>
                                        <TableHead className="text-right"></TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {projectsLoading ? (
                                        <TableRow>
                                            <TableCell colSpan={4} className="text-center py-20">
                                                <div className="flex flex-col items-center gap-4">
                                                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                                                    <p className="text-muted-foreground font-bold">Caricamento archivio...</p>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : sortedProjects.length > 0 ? (
                                        sortedProjects.map((project) => (
                                            <TableRow key={project.id} className="group hover:bg-primary/5 transition-colors border-b">
                                                <TableCell className="py-5">
                                                    <p className="font-black text-lg text-foreground leading-tight">
                                                        {project.showInfo?.artistName || 'Senza titolo'}
                                                    </p>
                                                </TableCell>
                                                <TableCell className="font-bold text-muted-foreground">{getFormattedDate(project.showInfo?.showDate)}</TableCell>
                                                <TableCell>
                                                    <span className="flex items-center text-muted-foreground font-bold">
                                                        <MapPin className="mr-1.5 h-3.5 w-3.5 text-primary/60" />
                                                        {project.showInfo?.location || 'Nessuna location'}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-right space-x-3 pr-6">
                                                    <Button variant="secondary" size="sm" onClick={() => handleViewProject(project.id)} className="font-bold shadow-sm">
                                                        <Eye className="mr-2 h-4 w-4" />
                                                        Anteprima
                                                    </Button>
                                                    <Button size="sm" onClick={() => router.push(`/project/${project.id}`)} className="font-black shadow-md px-6">
                                                        Modifica
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={4} className="text-center py-24 text-muted-foreground">
                                                <div className="flex flex-col items-center gap-2">
                                                    <p className="text-xl font-bold">Nessun rider trovato.</p>
                                                    <Button onClick={() => router.push('/')} variant="link" className="font-black">Torna alla Dashboard per crearne uno</Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>
            </main>
            {selectedProject && (
                <RiderQuickView
                    project={selectedProject}
                    open={!!selectedProject}
                    onOpenChange={(isOpen) => {
                        if (!isOpen) {
                            setSelectedProject(null);
                        }
                    }}
                />
            )}
        </div>
    );
};

export default MyRidersPage;
