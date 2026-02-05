import { useState, useEffect, useRef } from "react";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { useToast } from "@/hooks/use-toast";

const PROMPT_DISMISSED_KEY = "push_notification_prompt_dismissed";

export function PushNotificationPrompt() {
  const [showPrompt, setShowPrompt] = useState(false);
  const hasShownRef = useRef(false);
  const { isSupported, isSubscribed, isLoading, permission, subscribe } = usePushNotifications();
  const { toast } = useToast();

  useEffect(() => {
    if (hasShownRef.current) return;
    if (isLoading) return;

    const shouldShow = () => {
      if (!isSupported) return false;
      if (isSubscribed) return false;
      if (permission === "denied") return false;
      
      const dismissed = localStorage.getItem(PROMPT_DISMISSED_KEY);
      if (dismissed) {
        const dismissedDate = new Date(dismissed);
        const daysSinceDismissed = (Date.now() - dismissedDate.getTime()) / (1000 * 60 * 60 * 24);
        if (daysSinceDismissed < 7) return false;
      }
      
      return true;
    };

    if (shouldShow()) {
      const timer = setTimeout(() => {
        hasShownRef.current = true;
        setShowPrompt(true);
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [isSupported, isSubscribed, permission, isLoading]);

  const handleClose = () => {
    localStorage.setItem(PROMPT_DISMISSED_KEY, new Date().toISOString());
    setShowPrompt(false);
  };

  const handleEnable = async () => {
    const success = await subscribe();
    handleClose();
    
    if (success) {
      toast({
        title: "Notifications enabled",
        description: "You'll now receive alerts for NVR issues and important updates.",
      });
    } else if (permission === "denied") {
      toast({
        title: "Notifications blocked",
        description: "Please enable notifications in your browser settings.",
        variant: "destructive",
      });
    }
  };

  if (!showPrompt) return null;

  return (
    <Dialog open={showPrompt} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md" data-testid="dialog-push-notification-prompt">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            Enable Notifications
          </DialogTitle>
          <DialogDescription>
            Stay updated with real-time alerts for NVR issues, service requests, and important updates. 
            You can disable notifications anytime from the app.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-3 py-4">
          <div className="flex items-start gap-3 text-sm text-muted-foreground">
            <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-primary font-medium">1</span>
            </div>
            <span>Instant NVR offline/online alerts</span>
          </div>
          <div className="flex items-start gap-3 text-sm text-muted-foreground">
            <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-primary font-medium">2</span>
            </div>
            <span>New lead and service request updates</span>
          </div>
          <div className="flex items-start gap-3 text-sm text-muted-foreground">
            <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-primary font-medium">3</span>
            </div>
            <span>Payment and order confirmations</span>
          </div>
        </div>
        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button 
            variant="outline" 
            onClick={handleClose}
            data-testid="button-dismiss-notification-prompt"
          >
            Maybe Later
          </Button>
          <Button 
            onClick={handleEnable}
            disabled={isLoading}
            data-testid="button-enable-notifications"
          >
            <Bell className="h-4 w-4 mr-2" />
            Enable Notifications
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
