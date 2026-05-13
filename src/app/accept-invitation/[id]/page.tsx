'use client';

import * as React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useMemoFirebase, FirestorePermissionError, errorEmitter } from '@/firebase';
import { doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, AlertCircle, Loader2, LogIn, UserCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { AppHeader } from '@/components/layout/AppHeader';
import type { Invitation } from '@/lib/types';

export default function AcceptInvitationPage() {
    const params = useParams();
    const router = useRouter();
    const { toast } = useToast();
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    const invitationId = params.id as string;
    const [isAccepting, setIsAccepting] = React.useState(false);

    const invitationRef = useMemoFirebase(() => 
        firestore && invitationId ? doc(firestore, 'invitations', invitationId) : null,
        [firestore, invitationId]
    );
    
    const { data: invitation, isLoading: isInviteLoading } = useDoc<Invitation>(invitationRef);

    const handleAccept = async () => {
        if (!user || !firestore || !invitation) return;
        
        setIsAccepting(true);
        try {
            // Update invitation status
            await updateDoc(doc(firestore, 'invitations', invitationId), {
                status: 'accepted',
                acceptedByUid: user.uid
            });

            toast({
                title: "Invito Accettato!",
                description: "Ora puoi visualizzare i progetti condivisi nella tua dashboard.",
            });
            router.push('/');
        } catch (e: any) {
            toast({
                title: "Errore",
                description: "Impossibile accettare l'invito. Verifica i tuoi permessi.",
                variant: "destructive"
            });
        } finally {
            setIsAccepting(false);
        }
    };

    if (isUserLoading || isInviteLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        );
    }

    if (!user) {
        return (
            <div className="relative min-h-screen bg-background">
                <AppHeader />
                <main className="pt-40 flex items-center justify-center p-8">
                    <Card className="max-w-md w-full border-2 shadow-2xl rounded-3xl overflow-hidden">
                        <CardHeader className="bg-muted/30 text-center">
                            <LogIn className="h-12 w-12 text-primary mx-auto mb-4" />
                            <CardTitle className="text-2xl font-black uppercase">Accesso Richiesto</CardTitle>
                            <CardDescription className="font-bold">
                                Devi effettuare l'accesso per poter accettare l'invito alla collaborazione.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-8 text-center">
                            <Button onClick={() => window.location.reload()} className="w-full h-12 font-black shadow-lg">ACCEDI ORA</Button>
                        </CardContent>
                    </Card>
                </main>
            </div>
        );
    }

    const isEmailMismatch = invitation && invitation.email.toLowerCase() !== user.email?.toLowerCase();

    return (
        <div className="relative min-h-screen bg-background">
            <AppHeader />
            <main className="pt-40 flex items-center justify-center p-8">
                {!invitation ? (
                    <Card className="max-w-md w-full border-2 shadow-2xl rounded-3xl overflow-hidden border-destructive/20">
                        <CardHeader className="bg-destructive/10 text-center">
                            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
                            <CardTitle className="text-2xl font-black uppercase">Invito Non Trovato</CardTitle>
                            <CardDescription className="font-bold">
                                Il link potrebbe essere scaduto o revocato.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-8">
                            <Button variant="outline" onClick={() => router.push('/')} className="w-full h-12 font-black">TORNA ALLA DASHBOARD</Button>
                        </CardContent>
                    </Card>
                ) : invitation.status === 'accepted' ? (
                    <Card className="max-w-md w-full border-2 shadow-2xl rounded-3xl overflow-hidden border-emerald-500/20">
                        <CardHeader className="bg-emerald-500/10 text-center">
                            <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto mb-4" />
                            <CardTitle className="text-2xl font-black uppercase">Invito Già Accettato</CardTitle>
                            <CardDescription className="font-bold text-emerald-700">
                                Hai già accettato questa collaborazione.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-8">
                            <Button onClick={() => router.push('/')} className="w-full h-12 font-black shadow-lg bg-emerald-600 hover:bg-emerald-700 text-white">VAI AI PROGETTI</Button>
                        </CardContent>
                    </Card>
                ) : isEmailMismatch ? (
                    <Card className="max-w-md w-full border-2 shadow-2xl rounded-3xl overflow-hidden border-amber-500/20">
                        <CardHeader className="bg-amber-500/10 text-center">
                            <AlertCircle className="h-12 w-12 text-amber-600 mx-auto mb-4" />
                            <CardTitle className="text-2xl font-black uppercase">Email Differente</CardTitle>
                            <CardDescription className="font-bold">
                                Sei loggato come <strong>{user.email}</strong>, ma l'invito è per <strong>{invitation.email}</strong>.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-8 space-y-4">
                            <p className="text-sm text-center text-muted-foreground font-medium">Assicurati di utilizzare l'account corretto per accettare la collaborazione.</p>
                            <Button variant="outline" onClick={() => router.push('/')} className="w-full h-12 font-black">ESCI E CAMBIA ACCOUNT</Button>
                        </CardContent>
                    </Card>
                ) : (
                    <Card className="max-w-md w-full border-2 shadow-2xl rounded-3xl overflow-hidden">
                        <CardHeader className="bg-primary/10 text-center">
                            <UserCheck className="h-12 w-12 text-primary mx-auto mb-4" />
                            <CardTitle className="text-2xl font-black uppercase">Accetta Collaborazione</CardTitle>
                            <CardDescription className="font-bold">
                                Sei stato invitato come <strong>{invitation.role}</strong>.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-8 space-y-6">
                            <div className="bg-muted p-4 rounded-xl border-2 space-y-2">
                                <p className="text-xs font-black uppercase text-muted-foreground">Privilegi Assegnati</p>
                                <p className="font-bold text-sm">
                                    {invitation.role === 'editor' 
                                        ? 'Potrai modificare stage plot, input list e logistica.' 
                                        : 'Potrai visualizzare tutti i dati tecnici in sola lettura.'}
                                </p>
                            </div>
                            <Button 
                                onClick={handleAccept} 
                                disabled={isAccepting}
                                className="w-full h-14 font-black shadow-xl text-lg tracking-tight"
                            >
                                {isAccepting ? <Loader2 className="mr-2 h-6 w-6 animate-spin" /> : 'ACCETTA INVITO PROFESSIONALE'}
                            </Button>
                        </CardContent>
                    </Card>
                )}
            </main>
        </div>
    );
}
