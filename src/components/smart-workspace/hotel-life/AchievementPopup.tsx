// ============================================================
// NessaStay PMS — Hotel Life Achievement Popup
// ============================================================
import { useEffect, useState, useCallback } from "react";
import { useSmartWorkspace } from "@/contexts/SmartWorkspaceContext";
import { AvatarRenderer } from "../avatar/AvatarRenderer";
import { PartyPopper, Award, Target, Star, X } from "lucide-react";
import confetti from "canvas-confetti";

export function AchievementPopup() {
  const { activeEvent, dismissActiveEvent, state } = useSmartWorkspace();
  const [isVisible, setIsVisible] = useState(false);

  const handleDismiss = useCallback(() => {
    setIsVisible(false);
    setTimeout(() => {
      dismissActiveEvent();
    }, 400); // Wait for transition
  }, [dismissActiveEvent]);

  useEffect(() => {
    if (activeEvent) {
      setIsVisible(true);
      
      // Trigger confetti if it's a celebration
      if (["anniversary", "birthday", "sales_goal"].includes(activeEvent.type)) {
        const duration = 3000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

        const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

        const frame = () => {
          const timeLeft = animationEnd - Date.now();
          if (timeLeft <= 0) return;

          const particleCount = 50 * (timeLeft / duration);
          confetti({
            ...defaults,
            particleCount,
            colors: [state.theme.primaryColor, "#ffffff", "#ffd700"],
            origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
          });
          confetti({
            ...defaults,
            particleCount,
            colors: [state.theme.primaryColor, "#ffffff", "#ffd700"],
            origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
          });

          if (timeLeft > 0) {
            requestAnimationFrame(frame);
          }
        };
        frame();
      }

      // Auto dismiss after 8 seconds
      const timer = setTimeout(() => {
        handleDismiss();
      }, 8000);

      return () => clearTimeout(timer);
    }
  }, [activeEvent, state.theme.primaryColor, handleDismiss]);

  if (!activeEvent && !isVisible) return null;

  const getIcon = () => {
    switch (activeEvent?.type) {
      case "birthday": return <PartyPopper className="h-5 w-5 text-pink-500" />;
      case "anniversary": return <Star className="h-5 w-5 text-amber-500" />;
      case "sales_goal": return <Target className="h-5 w-5 text-emerald-500" />;
      case "checkin_record": return <Award className="h-5 w-5 text-blue-500" />;
      default: return <Star className="h-5 w-5 text-primary" />;
    }
  };

  return (
    <div className={`fixed bottom-6 right-6 z-50 transition-all duration-500 transform ${isVisible ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-10 opacity-0 scale-95'}`}>
      <div className="bg-background/95 backdrop-blur-md border border-border shadow-2xl rounded-2xl p-1 pr-6 flex items-center gap-4 max-w-sm relative overflow-hidden">
        
        {/* Animated Background Glow */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent pointer-events-none" />

        {/* Avatar Area */}
        <div className="relative shrink-0 -ml-2 -mb-2">
          {/* We force the pose based on the event to ensure it overrides normal state during the animation */}
          <AvatarRenderer 
            config={state.avatar} 
            size={90} 
            className="drop-shadow-lg"
          />
        </div>

        {/* Content */}
        <div className="py-4 relative z-10 flex-1">
          <div className="flex items-center gap-1.5 mb-1">
            {getIcon()}
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Hotel Life</span>
          </div>
          <h4 className="text-[14px] font-bold leading-tight text-foreground">{activeEvent?.title}</h4>
          <p className="text-[12px] text-muted-foreground mt-0.5 leading-snug">
            {activeEvent?.description}
          </p>
        </div>

        {/* Close Button */}
        <button 
          onClick={handleDismiss}
          className="absolute top-2 right-2 h-6 w-6 rounded-full bg-muted/50 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          <X className="h-3.5 w-3.5" />
        </button>

      </div>
    </div>
  );
}
