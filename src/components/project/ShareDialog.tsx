'use client';

import * as React from 'react';
import { Share2, Copy, Check, Globe, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { doc } from 'firebase/firestore';
import { useFirestore, updateDocumentNonBlocking } from '@/firebase';

interface ShareDialogProps {
  projectId: string;
  userId: string;
  isPublic?: boolean;
}

export function ShareDialog({ projectId, userId, isPublic = false }: ShareDialogProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isOpen, setIsOpen] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [isUpdating, setIsUpdating] = React.useState(false);

  // Generate the public link based on the current origin
  const shareUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}/share/${userId}/${projectId}`
    : '';

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast({
        title: 'Link copiato!',
        description: 'Ora puoi incollare il link per condividerlo.',
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast({
        title: 'Errore',
        description: 'Impossibile copiare il link.',
        variant: 'destructive',
      });
    }
  };

  const handleTogglePublic = async (checked: boolean) => {
    if (!firestore) return;
    setIsUpdating(true);
    try {
      const projectRef = doc(firestore, `users/${userId}/projects/${projectId}`);
      await updateDocumentNonBlocking(projectRef, { isPublic: checked });
      toast({
        title: checked ? 'Link Pubblico Attivato' : 'Link Pubblico Disattivato',
        description: checked 
          ? 'Chiunque abbia il link può visualizzare questo rider.' 
          : 'Solo i collaboratori possono accedere a questo rider.',
      });
    } catch (error) {
      toast({
        title: 'Errore',
        description: 'Impossibile aggiornare le impostazioni di condivisione.',
        variant: 'destructive',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="lg" className="font-medium shadow-sm h-10 rounded-full border-border/50 hover:bg-muted/50 transition-colors">
          <Share2 className="mr-2 h-4 w-4" /> Condividi
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md shadow-lg border-border/50 backdrop-blur-xl bg-background/95 sm:rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold tracking-tight">Condividi Rider</DialogTitle>
          <DialogDescription className="text-sm">
            Chiunque abbia questo link potrà visualizzare il rider, ma non modificarlo.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center space-x-4 py-4">
          <div className="flex-1 space-y-1">
            <Label htmlFor="public-link" className="font-medium flex items-center gap-2 text-sm">
              {isPublic ? <Globe className="h-4 w-4 text-green-500" /> : <Lock className="h-4 w-4 text-muted-foreground" />}
              {isPublic ? 'Accesso Pubblico' : 'Accesso Privato'}
            </Label>
            <p className="text-sm text-muted-foreground">
              {isPublic 
                ? 'Attualmente attivo. Usa il link qui sotto per condividere.' 
                : 'Attiva per generare un link di sola lettura.'}
            </p>
          </div>
          <Switch
            id="public-link"
            checked={isPublic}
            onCheckedChange={handleTogglePublic}
            disabled={isUpdating}
          />
        </div>
        {isPublic && (
          <div className="flex items-center space-x-2 pt-2 pb-4">
            <div className="grid flex-1 gap-2">
              <Label htmlFor="link" className="sr-only">
                Link
              </Label>
              <Input
                id="link"
                defaultValue={shareUrl}
                readOnly
                className="h-10 text-sm bg-muted/50 border-border/50 focus-visible:ring-0"
              />
            </div>
            <Button size="icon" onClick={handleCopyLink} className="h-10 w-10 shrink-0">
              <span className="sr-only">Copia</span>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
