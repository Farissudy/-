import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Router, Route, Switch } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
import ErrorBoundary from "@/components/ErrorBoundary";
import { ThemeProvider } from "@/contexts/ThemeContext";
import Home from "@/pages/Home";
import { useEffect } from "react";
import { audioEngine } from "@/lib/audioEngine";

// Global background + audio gate
import { HeartBackground } from "@/components/HeartBackground";
import { AutoplayGate } from "@/components/AutoplayGate";

// Use hash-based routing (/#/) to support opening index.html directly via file:// protocol
// Tolerant routing: unmatched paths are treated as anchor sections (e.g., /#/services → scroll to #services)
// For in-page anchors, use <Link href="/section"> instead of <a href="#section">
function AppRouter() {
  return (
    <Router hook={useHashLocation}>
      <Switch>
        {/* Gift + App routes live in Home.tsx */}
        <Route>
          <Home />
        </Route>
      </Switch>
    </Router>
  );
}

// Note on theming:
// - Choose defaultTheme based on your design (light or dark background)
// - Update the color palette in index.css to match
// - If you want switchable themes, add `switchable` prop and use `useTheme` hook

function App() {
  // Try autoplay background on first load.
  // If the browser blocks it (common on mobile), we auto-retry on the first user touch anywhere.
  useEffect(() => {
    let disposed = false;
    void audioEngine.play().catch(() => {});

    const retry = () => {
      if (disposed) return;
      void audioEngine.play().catch(() => {});
    };

    window.addEventListener("pointerdown", retry, { once: true });
    window.addEventListener("keydown", retry, { once: true });

    return () => {
      disposed = true;
      window.removeEventListener("pointerdown", retry);
      window.removeEventListener("keydown", retry);
    };
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <HeartBackground />
          <AutoplayGate />
          <AppRouter />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

