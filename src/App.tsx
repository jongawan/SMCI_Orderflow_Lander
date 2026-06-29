import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import LandingPage from "@/pages/landing";

export default function App() {
  return (
    <TooltipProvider>
      <LandingPage />
      <Toaster />
    </TooltipProvider>
  );
}
