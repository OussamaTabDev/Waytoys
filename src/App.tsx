import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import { useAppStore } from "@/stores/appStore";
import { CommandPalette } from "@/components/shared/CommandPalette";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import SnippingToolPage from "./pages/SnippingToolPage";

const queryClient = new QueryClient();

function hexToHSL(hex: string): { h: number; s: number; l: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return { h: 175, s: 70, l: 50 };
  let r = parseInt(result[1], 16) / 255;
  let g = parseInt(result[2], 16) / 255;
  let b = parseInt(result[3], 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function ThemeApplicator() {
  const { currentTheme } = useAppStore();

  useEffect(() => {
    const root = document.documentElement;
    
    // Mode
    if (currentTheme.mode === 'system') {
      root.classList.toggle('dark', window.matchMedia('(prefers-color-scheme: dark)').matches);
    } else {
      root.classList.toggle('dark', currentTheme.mode === 'dark');
    }

    // Spacing & surface
    root.setAttribute('data-spacing', currentTheme.spacing);
    root.setAttribute('data-surface', currentTheme.surface);

    // Scale
    const scaleMap = { tight: 0.85, normal: 1, relaxed: 1.15 };
    root.style.setProperty('--space-scale', String(scaleMap[currentTheme.paddingScale] ?? 1));

    // Fonts
    root.style.setProperty('--font-sans', currentTheme.font);
    root.style.setProperty('--font-mono', `"${currentTheme.monoFont}"`);
    const fontSizeMap = { small: '14px', default: '16px', large: '18px' };
    root.style.setProperty('--font-size-base', fontSizeMap[currentTheme.fontSize] ?? '16px');
    document.body.style.fontSize = fontSizeMap[currentTheme.fontSize] ?? '16px';
    const fontWeightMap = { light: '300', regular: '400', medium: '500', bold: '600' };
    root.style.setProperty('--font-weight-base', fontWeightMap[currentTheme.fontWeight] ?? '400');

    // Radius
    const radiusMap: Record<string, string> = { sharp: '0.25rem', rounded: '0.5rem', pill: '0.75rem' };
    root.style.setProperty('--radius', currentTheme.radius === 'custom' ? `${currentTheme.customRadius / 16}rem` : radiusMap[currentTheme.radius]);

    // Accent color
    const hsl = hexToHSL(currentTheme.accent);
    root.style.setProperty('--primary', `${hsl.h} ${hsl.s}% ${hsl.l}%`);
    root.style.setProperty('--accent', `${hsl.h} ${hsl.s}% ${hsl.l}%`);
    root.style.setProperty('--ring', `${hsl.h} ${hsl.s}% ${hsl.l}%`);
    root.style.setProperty('--sidebar-primary', `${hsl.h} ${hsl.s}% ${hsl.l}%`);
    root.style.setProperty('--shadow-glow', currentTheme.enableGlow ? `0 0 30px -5px hsl(${hsl.h} ${hsl.s}% ${hsl.l}% / 0.3)` : 'none');

    // Shadows
    if (!currentTheme.enableShadows) {
      root.style.setProperty('--shadow-sm', 'none');
      root.style.setProperty('--shadow-md', 'none');
      root.style.setProperty('--shadow-lg', 'none');
    } else {
      const isDarkForShadow = root.classList.contains('dark');
      root.style.setProperty('--shadow-sm', isDarkForShadow ? '0 2px 8px -2px hsl(0 0% 0% / 0.3)' : '0 2px 10px -3px hsl(222 30% 10% / 0.12)');
      root.style.setProperty('--shadow-md', isDarkForShadow ? '0 8px 24px -8px hsl(0 0% 0% / 0.4)' : '0 10px 30px -12px hsl(222 30% 10% / 0.18)');
      root.style.setProperty('--shadow-lg', isDarkForShadow ? '0 16px 48px -12px hsl(0 0% 0% / 0.5)' : '0 20px 60px -28px hsl(222 30% 10% / 0.22)');
    }

    // Primary/Card background colors (base values, will be shifted by color temperature below)
    const bgHsl = hexToHSL(currentTheme.primaryBackground);
    const cardHsl = hexToHSL(currentTheme.cardBackground);

    // Borders
    root.style.setProperty('--border-opacity', currentTheme.enableBorders ? String(currentTheme.borderOpacity / 100) : '0');
    root.style.setProperty('--border-thickness', `${currentTheme.borderThickness}px`);

    // Animations
    const speedMap = { instant: '0ms', fast: '150ms', normal: '300ms' };
    root.style.setProperty('--animation-duration', currentTheme.enableAnimations && !currentTheme.reduceMotion ? speedMap[currentTheme.animationSpeed] : '0ms');

    // Element height
    const heightMap = { small: '32px', default: '40px', tall: '48px' };
    root.style.setProperty('--element-height', heightMap[currentTheme.elementHeight]);

    // Color temperature
    const tempShifts: Record<string, { bg: number; fg: number }> = {
      warm: { bg: 5, fg: -3 },
      neutral: { bg: 0, fg: 0 },
      cool: { bg: -8, fg: 5 },
    };
    const shift = tempShifts[currentTheme.colorTemperature] ?? tempShifts.neutral;
    root.style.setProperty('--color-temp-hue-shift', String(shift.bg));
    
    // Apply hue shift to foreground and muted-foreground
    const isDark = root.classList.contains('dark');
    const fgBase = isDark ? { h: 210, s: 20, l: 95 } : { h: 222, s: 30, l: 10 };
    root.style.setProperty('--foreground', `${fgBase.h + shift.fg} ${fgBase.s}% ${fgBase.l}%`);
    const mutedFgBase = isDark ? { h: 215, s: 15, l: 55 } : { h: 220, s: 12, l: 40 };
    root.style.setProperty('--muted-foreground', `${mutedFgBase.h + shift.fg} ${mutedFgBase.s}% ${mutedFgBase.l}%`);
    
    // Apply hue shift to card-foreground and sidebar-foreground
    root.style.setProperty('--card-foreground', `${fgBase.h + shift.fg} ${fgBase.s}% ${fgBase.l}%`);
    root.style.setProperty('--popover-foreground', `${fgBase.h + shift.fg} ${fgBase.s}% ${fgBase.l}%`);
    const sidebarFgBase = isDark ? { h: 210, s: 15, l: 70 } : { h: 220, s: 12, l: 40 };
    root.style.setProperty('--sidebar-foreground', `${sidebarFgBase.h + shift.fg} ${sidebarFgBase.s}% ${sidebarFgBase.l}%`);
    
    // Apply hue shift to backgrounds too
    const bgShifted = { h: bgHsl.h + shift.bg, s: bgHsl.s, l: bgHsl.l };
    const cardShifted = { h: cardHsl.h + shift.bg, s: cardHsl.s, l: cardHsl.l };
    root.style.setProperty('--background', `${bgShifted.h} ${bgShifted.s}% ${bgShifted.l}%`);
    root.style.setProperty('--sidebar-background', `${bgShifted.h} ${bgShifted.s}% ${Math.max(bgShifted.l - 2, 0)}%`);
    root.style.setProperty('--card', `${cardShifted.h} ${cardShifted.s}% ${cardShifted.l}%`);
    root.style.setProperty('--popover', `${cardShifted.h} ${cardShifted.s}% ${Math.min(cardShifted.l + 2, 100)}%`);
    root.style.setProperty('--muted', `${cardShifted.h} ${cardShifted.s}% ${Math.min(cardShifted.l + 5, 100)}%`);
    root.style.setProperty('--secondary', `${cardShifted.h} ${cardShifted.s}% ${Math.min(cardShifted.l + 3, 100)}%`);
    root.style.setProperty('--input', `${cardShifted.h} ${cardShifted.s}% ${Math.min(cardShifted.l + 8, 100)}%`);
    root.style.setProperty('--sidebar-accent', `${cardShifted.h} ${cardShifted.s}% ${Math.min(cardShifted.l + 5, 100)}%`);
    
    // Border color with temperature shift
    const borderBase = isDark ? { h: 220, s: 15, l: 18 } : { h: 214, s: 18, l: 88 };
    root.style.setProperty('--border', `${borderBase.h + shift.bg} ${borderBase.s}% ${borderBase.l}%`);
    root.style.setProperty('--sidebar-border', `${borderBase.h + shift.bg} ${borderBase.s}% ${borderBase.l}%`);

    // Tool card custom color
    if (currentTheme.toolCardColor && currentTheme.surface !== 'flat') {
      const tcHsl = hexToHSL(currentTheme.toolCardColor);
      root.style.setProperty('--tool-card-bg', `${tcHsl.h} ${tcHsl.s}% ${tcHsl.l}%`);
    } else {
      root.style.removeProperty('--tool-card-bg');
    }
  }, [currentTheme]);

  return null;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <ThemeApplicator />
      <CommandPalette />
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/snipping-tool" element={<SnippingToolPage />} />
          <Route path="/*" element={<Index />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
