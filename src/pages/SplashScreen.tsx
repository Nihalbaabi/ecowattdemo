import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Zap } from "lucide-react";

export default function SplashScreen() {
  const navigate = useNavigate();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(() => navigate("/home"), 300);
    }, 3000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div
      className={`fixed inset-0 z-[100] bg-background flex flex-col items-center justify-center transition-opacity duration-300 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Bulb glow */}
      <div className="relative mb-6">
        <div className="absolute inset-0 w-24 h-24 rounded-full bg-primary/20 blur-2xl animate-pulse" />
        <div className="relative w-24 h-24 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center glow-border">
          <Zap className="w-12 h-12 text-primary drop-shadow-[0_0_20px_hsl(142_72%_50%/0.6)]" />
        </div>
      </div>
      <h1 className="text-4xl font-bold text-foreground glow-text tracking-wider mb-2">ECOWATT</h1>
      <p className="text-sm text-muted-foreground tracking-widest uppercase">Own Your Energy</p>
    </div>
  );
}
