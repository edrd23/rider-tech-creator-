
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { UserPlus, UserCheck, Clock, Mail, Loader2, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useUser, useFirestore, useCollection, useMemoFirebase, FirestorePermissionError, errorEmitter } from '@/firebase';
import { collection, addDoc, doc, deleteDoc, serverTimestamp, query, where } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import type { Invitation } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { sendInvitation } from '@/ai/flows/send-invitation-flow';
import { AppHeader } from '@/components/layout/AppHeader';
import { cn } from '@/lib/utils';

const CollaboratorsPage = () => {
    const { toast } = useToast();
    const firestore = useFirestore();
    const { user } = useUser();
    const [email, setEmail] = React.useState('');
    const [role, setRole] = React.useState<'editor' | 'viewer'>('viewer');
    const [isSending, setIsSending] = React.useState(false);
    
    const invitationsQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(collection(firestore, 'invitations'), where('invitedBy', '==', user.uid));
    }, [user, firestore]);

    const { data: invitations, isLoading } = useCollection<Invitation>(invitationsQuery);
    
    const handleSendInvite = async () => {
        if (!user || !firestore) {
            toast({ title: 'Errore', description: 'Devi essere loggato per invitare collaboratori.', variant: 'destructive' });
            return;
        }
        if (!email) {
            toast({ title: 'Errore', description: 'Inserisci un indirizzo email.', variant: 'destructive' });
            return;
        }
        
        setIsSending(true);
        const invitationsRef = collection(firestore, 'invitations');

        const newInvitation = {
            email: email.toLowerCase().trim(),
            role: role,
            status: 'pending' as const,
            invitedBy: user.uid,
            createdAt: serverTimestamp(),
        };

        addDoc(invitationsRef, newInvitation)
            .then((docRef) => {
                const invitationLink = `${window.location.origin}/accept-invitation/${docRef.id}`;
                
                // Send email notification via Genkit Flow
                sendInvitation({
                  inviterName: user.displayName || user.email || 'Un utente',
                  projectName: 'i suoi progetti professionali',
                  inviteeEmail: email.toLowerCase().trim(),
                  invitationLink,
                  role,
                });

                toast({
                    title: "Invito Inviato!",
                    description: `${email} è stato invitato via email.`,
                });
                setEmail('');
            })
            .catch(async (serverError) => {
                const permissionError = new FirestorePermissionError({
                    path: invitationsRef.path,
                    operation: 'create',
                    requestResourceData: newInvitation
                });
                errorEmitter.emit('permission-error', permissionError);
            })
            .finally(() => {
                setIsSending(false);
            });
    };
    
    const handleDeleteCollaborator = async (invitationId: string) => {
        if (!firestore) return;
        const docRef = doc(firestore, 'invitations', invitationId);
        
        deleteDoc(docRef)
            .then(() => {
                toast({ title: "Collaboratore rimosso", description: "L'invito è stato revocato." });
            })
            .catch((serverError) => {
                const permissionError = new FirestorePermissionError({
                    path: docRef.path,
                    operation: 'delete',
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    return (
        <div className="relative min-h-screen bg-background">
            <AppHeader />
            <main className="pt-32 pb-12 transition-all duration-300">
                <div className="p-8 max-w-7xl mx-auto">
                    <Card className="rounded-3xl border-2 shadow-xl overflow-hidden">
                        <CardHeader className="bg-muted/30 pb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div>
                                <CardTitle className="text-3xl font-black tracking-tight uppercase">GESTIONE COLLABORATORI</CardTitle>
                                <CardDescription className="text-lg font-bold text-muted-foreground">
                                    Invita colleghi via email a visualizzare o modificare i tuoi rider.
                                </CardDescription>
                            </div>
                             <Dialog>
                                <DialogTrigger asChild>
                                    <Button className="font-black h-12 px-8 shadow-lg uppercase tracking-wider text-xs">
                                        <UserPlus className="mr-2 h-5 w-5" />
                                        Invita Ora
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="shadow-2xl border-2">
                                    <DialogHeader>
                                        <DialogTitle className="text-2xl font-black">INVITA COLLABORATORE</DialogTitle>
                                        <DialogDescription className="font-bold text-muted-foreground">
                                            Verrà inviata un'email professionale con un link per accettare l'invito.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div className="space-y-6 py-6">
                                        <div className="space-y-2">
                                            <Label htmlFor="email" className="text-[10px] font-black uppercase text-muted-foreground">Email Collaboratore</Label>
                                            <div className="relative">
                                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                <Input id="email" type="email" placeholder="collaboratore@example.com" value={email} onChange={e => setEmail(e.target.value)} className="pl-10 h-11 font-bold" />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="role" className="text-[10px] font-black uppercase text-muted-foreground">Ruolo Assegnato</Label>
                                            <Select onValueChange={(value: 'editor' | 'viewer') => setRole(value)} defaultValue={role}>
                                                <SelectTrigger id="role" className="h-11 font-bold">
                                                    <SelectValue placeholder="Seleziona un ruolo" />
                                                </SelectTrigger>
                                                <SelectContent className="shadow-xl">
                                                    <SelectItem value="editor" className="font-bold">EDITOR (Modifica completa)</SelectItem>
                                                    <SelectItem value="viewer" className="font-bold">VIEWER (Solo visualizzazione)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <Button variant="ghost" className="font-bold" onClick={() => setEmail('')}>Annulla</Button>
                                        <Button type="submit" onClick={handleSendInvite} disabled={isSending} className="font-black px-8 h-11 shadow-md">
                                            {isSending ? 'Invio in corso...' : 'Invia Invito Professionale'}
                                        </Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        </CardHeader>
                        <CardContent className="p-0">
                             <Table>
                                <TableHeader className="bg-muted/50">
                                    <TableRow className="border-b-2">
                                        <TableHead className="font-black uppercase text-[10px] tracking-widest py-4 pl-8">Utente</TableHead>
                                        <TableHead className="font-black uppercase text-[10px] tracking-widest py-4">Ruolo</TableHead>
                                        <TableHead className="font-black uppercase text-[10px] tracking-widest py-4">Stato</TableHead>
                                        <TableHead className="text-right font-black uppercase text-[10px] tracking-widest py-4 pr-8">Azioni</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {isLoading ? (
                                         <TableRow>
                                            <TableCell colSpan={4} className="text-center py-20">
                                                <div className="flex flex-col items-center gap-4">
                                                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                                                    <p className="text-muted-foreground font-bold">Caricamento collaboratori...</p>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : invitations && invitations.length > 0 ? (
                                        invitations.map((invite) => (
                                            <TableRow key={invite.id} className="hover:bg-primary/5 transition-colors border-b">
                                                <TableCell className="font-black text-lg py-5 pl-8">{invite.email}</TableCell>
                                                <TableCell className="capitalize">
                                                    <Badge variant="outline" className="font-bold border-2 border-primary/20 bg-primary/5 text-primary uppercase text-[10px] tracking-wider px-3">
                                                        {invite.role}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge className={cn("font-black shadow-sm uppercase text-[10px] tracking-widest px-3", invite.status === 'pending' ? 'bg-amber-500 hover:bg-amber-600' : 'bg-emerald-600 hover:bg-emerald-700')}>
                                                        {invite.status === 'pending' ? <Clock className="mr-1.5 h-3 w-3" /> : <UserCheck className="mr-1.5 h-3 w-3" />}
                                                        {invite.status === 'pending' ? 'In attesa' : 'Attivo'}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right pr-8">
                                                   <AlertDialog>
                                                        <AlertDialogTrigger asChild>
                                                            <Button variant="ghost" size="icon" className="h-10 w-10 text-destructive hover:bg-destructive/10 rounded-full">
                                                                <Trash2 className="h-5 w-5" />
                                                            </Button>
                                                        </AlertDialogTrigger>
                                                        <AlertDialogContent className="shadow-2xl border-2">
                                                            <AlertDialogHeader>
                                                                <AlertDialogTitle className="font-black text-2xl uppercase">Revocare l'accesso?</AlertDialogTitle>
                                                                <AlertDialogDescription className="font-bold text-lg text-muted-foreground">
                                                                    Questa azione rimuoverà l'invito per {invite.email}. L'utente non potrà più visualizzare i tuoi progetti.
                                                                </AlertDialogDescription>
                                                            </AlertDialogHeader>
                                                            <AlertDialogFooter className="mt-6">
                                                                <AlertDialogCancel className="font-bold h-12">Annulla</AlertDialogCancel>
                                                                <AlertDialogAction onClick={() => handleDeleteCollaborator(invite.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-black h-12 shadow-lg uppercase">Rimuovi</AlertDialogAction>
                                                            </AlertDialogFooter>
                                                        </AlertDialogContent>
                                                    </AlertDialog>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={4} className="text-center py-24 text-muted-foreground">
                                                <div className="flex flex-col items-center gap-2">
                                                    <p className="text-xl font-bold">Nessun collaboratore attivo.</p>
                                                    <p className="text-sm font-medium">Usa il tasto sopra per invitare i tuoi colleghi.</p>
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
        </div>
    );
};

export default CollaboratorsPage;
