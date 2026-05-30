'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Bell, ChevronDown, Plus, LogOut, User, UserCheck, Calendar, LogIn, Mail, Eye, EyeOff, Sparkles, Megaphone } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAuth, useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, Timestamp } from 'firebase/firestore';
import { signOut as firebaseSignOut, updateProfile, signInWithPopup, GoogleAuthProvider, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/ThemeToggle';
import type { Project, Invitation } from '@/lib/types';
import { isToday, isWithinInterval, addDays } from 'date-fns';

const navLinks = [
  { href: '/', label: 'Dashboard' },
  { href: '/my-riders', label: 'My Riders' },
  { href: '/collaborators', label: 'Collaboratori' },
];

type NotificationType = 'deadline' | 'collaborator' | 'news';

interface AppNotification {
    id: string;
    type: NotificationType;
    title: string;
    description: string;
    date: Date;
    link?: string;
}

export const AppHeader = ({ onCreateNew }: { onCreateNew?: () => void }) => {
    const router = useRouter();
    const pathname = usePathname();
    const auth = useAuth();
    const { user } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    const fileInputRef = React.useRef<HTMLInputElement>(null);
    
    const [unreadCount, setUnreadCount] = React.useState(0);
    const [profileName, setProfileName] = React.useState('');
    const [profileImage, setProfileImage] = React.useState('');
    const [isProfileDialogOpen, setIsProfileDialogOpen] = React.useState(false);
    
    const [isAuthDialogOpen, setIsAuthDialogOpen] = React.useState(false);
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [showPassword, setShowPassword] = React.useState(false);

    const projectsRef = useMemoFirebase(() => 
        user && firestore ? collection(firestore, `users/${user.uid}/projects`) : null,
        [user, firestore]
    );
    const { data: projects } = useCollection<Project>(projectsRef);

    const invitationsRef = useMemoFirebase(() => 
        user && firestore ? collection(firestore, 'invitations') : null,
        [user, firestore]
    );
    const invitationsQuery = useMemoFirebase(() => 
        invitationsRef && user?.email ? query(invitationsRef, where('email', '==', user.email), where('status', '==', 'pending')) : null,
        [invitationsRef, user?.email]
    );
    const { data: incomingInvites } = useCollection<Invitation>(invitationsQuery);

    const notifications = React.useMemo(() => {
        const list: AppNotification[] = [];
        
        list.push({
            id: 'news-1',
            type: 'news',
            title: 'Novità Editor 3D',
            description: 'Abbiamo aggiunto nuove icone 3D e l\'Auto-Zoom intelligente nello Stage Plot. Scoprilo ora!',
            date: new Date(),
        });

        if (projects) {
            projects.forEach(p => {
                const showDate = p.showInfo.showDate;
                if (!showDate) return;
                let date: Date;
                if (showDate instanceof Date) date = showDate;
                else if (showDate && 'seconds' in showDate) date = new Timestamp((showDate as any).seconds, (showDate as any).nanoseconds).toDate();
                else return;
                if (isToday(date)) {
                    list.push({ id: `deadline-${p.id}`, type: 'deadline', title: 'Show Oggi!', description: `Il rider per "${p.showInfo.artistName}" è oggi.`, date: new Date(), link: `/project/${p.id}` });
                } else if (isWithinInterval(date, { start: new Date(), end: addDays(new Date(), 3) })) {
                    list.push({ id: `deadline-${p.id}`, type: 'deadline', title: 'Scadenza imminente', description: `Mancano pochi giorni a "${p.showInfo.artistName}".`, date: new Date(), link: `/project/${p.id}` });
                }
            });
        }
        if (incomingInvites) {
            incomingInvites.forEach(invite => {
                list.push({ id: `invite-${invite.id}`, type: 'collaborator', title: 'Nuovo Invito', description: `Sei stato invitato a collaborare.`, date: invite.createdAt instanceof Date ? invite.createdAt : new Timestamp((invite.createdAt as any).seconds, (invite.createdAt as any).nanoseconds).toDate(), link: '/collaborators' });
            });
        }
        return list.sort((a, b) => b.date.getTime() - a.date.getTime());
    }, [projects, incomingInvites]);

    React.useEffect(() => { setUnreadCount(notifications.length); }, [notifications]);

    React.useEffect(() => {
        if (user) {
            setProfileName(user.displayName || '');
            const localImage = localStorage.getItem(`profileImage_${user.uid}`);
            setProfileImage(localImage || user.photoURL || '');
        }
    }, [user]);

    const handleSignOut = async () => {
        try { await firebaseSignOut(auth); toast({ title: 'Logout effettuato' }); router.push('/'); } catch (error: any) { toast({ title: 'Errore logout', variant: 'destructive' }); }
    };
    
    const handleGoogleSignIn = async () => {
        try { 
            const provider = new GoogleAuthProvider();
            provider.setCustomParameters({ prompt: 'select_account' });
            await signInWithPopup(auth, provider); 
            setIsAuthDialogOpen(false); 
            toast({ title: 'Accesso effettuato!', description: 'Benvenuto su Rider Tech Creator.' });
        } catch (error: any) { 
            console.error("Login Error:", error);
            toast({ title: 'Errore accesso', description: error.message, variant: 'destructive' }); 
        }
    };

    const handleEmailSignUp = async () => {
        if (!email || !password) return;
        try { await createUserWithEmailAndPassword(auth, email, password); setIsAuthDialogOpen(false); } catch (error: any) { toast({ title: 'Errore registrazione', description: error.message, variant: 'destructive' }); }
    };

    const handleEmailSignIn = async () => {
        if (!email || !password) return;
        try { await signInWithEmailAndPassword(auth, email, password); setIsAuthDialogOpen(false); } catch (error: any) { toast({ title: 'Errore accesso', description: error.message, variant: 'destructive' }); }
    };

    const handleProfileSave = async () => {
        if (!user) return;
        try { await updateProfile(user, { displayName: profileName, photoURL: profileImage.startsWith('data:') ? user.photoURL : profileImage }); setIsProfileDialogOpen(false); toast({ title: 'Profilo salvato' }); } catch (error: any) { toast({ title: 'Errore salvataggio', variant: 'destructive' }); }
    };

    return (
        <header className="fixed top-0 left-0 right-0 h-24 bg-background/80 backdrop-blur-xl flex items-center justify-between px-8 border-b border-border/50 z-50 transition-all duration-300 shadow-sm">
            <div className="flex items-center gap-4">
                <Button variant="ghost" className="p-0 h-auto hover:bg-transparent transition-transform hover:scale-105 active:scale-95 overflow-visible" onClick={() => router.push('/')} title="Torna alla Dashboard">
                    <Logo className="h-48 w-48 drop-shadow-lg" />
                </Button>
                <div className="hidden sm:block">
                    <h1 className="text-2xl font-black text-foreground leading-none tracking-tighter uppercase drop-shadow-sm">RIDER TECH CREATOR</h1>
                </div>
            </div>
            <nav className="hidden lg:flex items-center gap-10">
                {navLinks.map(link => (
                    <a key={link.href} href={link.href} className={cn("text-sm font-bold uppercase tracking-wider transition-all duration-300 pb-1 relative group", pathname === link.href ? 'text-primary' : 'text-muted-foreground hover:text-foreground')}>
                        {link.label}
                        <span className={cn("absolute bottom-0 left-0 w-full h-0.5 bg-primary transition-transform duration-300 origin-left", pathname === link.href ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100")} />
                    </a>
                ))}
            </nav>
            <div className="flex items-center gap-4">
                <Button onClick={onCreateNew || (() => router.push('/'))} className='font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all h-10 px-6 relative overflow-hidden group'>
                    <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                    <Plus className="mr-2 h-4 w-4 relative z-10" /> <span className="relative z-10">Nuovo Rider</span>
                </Button>
                <ThemeToggle />
                {user ? (
                    <>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground rounded-full relative h-10 w-10" onClick={() => setUnreadCount(0)}>
                                    <Bell size={20} />
                                    {unreadCount > 0 && <span className="absolute top-2 right-2 h-2.5 w-2.5 rounded-full bg-primary ring-2 ring-background animate-pulse"></span>}
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-80 shadow-2xl border-2">
                                <DropdownMenuLabel className="font-bold flex items-center gap-2">
                                    <Megaphone className="h-4 w-4 text-primary" /> Notifiche & Aggiornamenti
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <ScrollArea className="h-80">
                                    {notifications.length > 0 ? notifications.map((notif) => (
                                        <React.Fragment key={notif.id}>
                                            <DropdownMenuItem className="flex flex-col items-start gap-1 p-3 cursor-pointer" onClick={() => notif.link && router.push(notif.link)}>
                                                <div className="flex items-center gap-2 mb-1">
                                                    {notif.type === 'deadline' && <Calendar className="h-4 w-4 text-destructive" />}
                                                    {notif.type === 'collaborator' && <UserCheck className="h-4 w-4 text-blue-500" />}
                                                    {notif.type === 'news' && <Sparkles className="h-4 w-4 text-amber-500" />}
                                                    <span className="font-bold text-sm">{notif.title}</span>
                                                </div>
                                                <p className="text-xs text-muted-foreground leading-relaxed">{notif.description}</p>
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                        </React.Fragment>
                                    )) : <div className="p-8 text-center text-muted-foreground text-sm font-medium">Nessuna notifica presente.</div>}
                                </ScrollArea>
                            </DropdownMenuContent>
                        </DropdownMenu>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <div className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity">
                                    <Avatar className="h-10 w-10 border-2 border-primary/20 shadow-sm">
                                        <AvatarImage src={profileImage || user?.photoURL || undefined} alt={user?.displayName || 'User'} />
                                        <AvatarFallback className="font-bold">{user?.displayName?.charAt(0) || user?.email?.charAt(0) || 'U'}</AvatarFallback>
                                    </Avatar>
                                    <ChevronDown size={16} className="text-muted-foreground" />
                                </div>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="shadow-2xl border-2">
                                <DropdownMenuItem onClick={() => setIsProfileDialogOpen(true)} className="font-bold">
                                    <User className="mr-2 h-4 w-4" /> Il mio Profilo
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={handleSignOut} className="text-destructive font-bold">
                                    <LogOut className="mr-2 h-4 w-4" /> Log Out
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </>
                ) : (
                    <Button variant="default" className='font-bold h-10 px-6 shadow-md' onClick={() => setIsAuthDialogOpen(true)}>
                        <LogIn className="mr-2 h-4 w-4" /> Accedi
                    </Button>
                )}
            </div>
            <Dialog open={isProfileDialogOpen} onOpenChange={setIsProfileDialogOpen}>
                <DialogContent className="shadow-2xl border-2">
                    <DialogHeader><DialogTitle className="text-xl font-bold">Il mio Profilo</DialogTitle></DialogHeader>
                    <div className="space-y-6 py-4">
                        <div className="flex items-center gap-6">
                            <Avatar className="h-20 w-20 border-4 border-primary/10 shadow-lg"><AvatarImage src={profileImage} /><AvatarFallback className="text-2xl font-bold">{profileName?.charAt(0)}</AvatarFallback></Avatar>
                            <div className="space-y-2">
                                <Button variant="outline" className="font-bold" onClick={() => fileInputRef.current?.click()}>Cambia foto</Button>
                                <p className="text-[10px] text-muted-foreground uppercase font-black">Formato: JPG, PNG</p>
                            </div>
                            <input type="file" ref={fileInputRef} onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                    const reader = new FileReader();
                                    reader.onloadend = () => { setProfileImage(reader.result as string); if (user) localStorage.setItem(`profileImage_${user.uid}`, reader.result as string); };
                                    reader.readAsDataURL(file);
                                }
                            }} className="hidden" accept="image/*" />
                        </div>
                        <div className="space-y-2"><Label className="text-xs font-black uppercase text-muted-foreground">Nome Visualizzato</Label><Input value={profileName} onChange={(e) => setProfileName(e.target.value)} className="h-11 font-bold" /></div>
                    </div>
                    <DialogFooter><Button onClick={handleProfileSave} className="font-bold px-8 shadow-md">Salva Profilo</Button></DialogFooter>
                </DialogContent>
            </Dialog>
            <Dialog open={isAuthDialogOpen} onOpenChange={setIsAuthDialogOpen}>
                <DialogContent className="sm:max-w-[425px] shadow-2xl border-2">
                    <DialogHeader><DialogTitle className="text-center text-3xl font-black tracking-tighter uppercase">BENVENUTO</DialogTitle></DialogHeader>
                    <div className="space-y-6 pt-4">
                        <Button variant="outline" className="w-full h-12 font-bold shadow-sm flex items-center justify-center gap-3" onClick={handleGoogleSignIn}>
                            <svg className="h-5 w-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c1.61-3.21 2.53-7.07 2.53-10.34z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                            Continua con Google
                        </Button>
                        <div className="relative"><div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div><div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-2 text-muted-foreground font-black">Oppure con email</span></div></div>
                        <div className="space-y-4">
                            <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-muted-foreground">Email</Label><Input type="email" value={email} onChange={e => setEmail(e.target.value)} className="h-11" /></div>
                            <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-muted-foreground">Password</Label><div className="relative"><Input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} className="h-11" /><Button variant="ghost" size="icon" className="absolute top-0 right-0 h-full px-3" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Button></div></div>
                            <div className='flex flex-col gap-2 pt-2'><Button onClick={handleEmailSignIn} className='w-full h-12 font-bold shadow-md'>Accedi</Button><Button variant="secondary" onClick={handleEmailSignUp} className='w-full h-12 font-bold'>Crea Account</Button></div>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </header>
    );
}
