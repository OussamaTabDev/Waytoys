import { useState, useEffect, useCallback } from 'react';
import { Copy, Check, Pin, X, Sun, Moon, CircleCheck, CircleAlert } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/stores/appStore';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from '@/components/ui/tooltip';

interface ColorPickerWindowProps {
  isOpen: boolean;
  onClose: () => void;
  initialColor?: string;
  position?: { x: number; y: number };
}

interface ColorFormat {
  label: string;
  value: string;
  key: string;
}

// Color conversion utilities
const hexToRgb = (hex: string) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 0, g: 0, b: 0 };
};

const rgbToHsl = (r: number, g: number, b: number) => {
  r /= 255; g /= 255; b /= 255;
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
};

const rgbToCmyk = (r: number, g: number, b: number) => {
  const rp = r / 255, gp = g / 255, bp = b / 255;
  const k = 1 - Math.max(rp, gp, bp);
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  const c = Math.round((1 - rp - k) / (1 - k) * 100);
  const m = Math.round((1 - gp - k) / (1 - k) * 100);
  const y = Math.round((1 - bp - k) / (1 - k) * 100);
  return { c, m, y, k: Math.round(k * 100) };
};

const getLuminance = (r: number, g: number, b: number) => {
  const [rs, gs, bs] = [r, g, b].map(v => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
};

const getContrastRatio = (l1: number, l2: number) => {
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
};

export function ColorPickerWindow({ isOpen, onClose, initialColor = '#2dd4bf', position }: ColorPickerWindowProps) {
  const { currentTheme } = useAppStore();
  const popupRadius = currentTheme.popupCornerRadius ?? 12;
  const [selectedColor, setSelectedColor] = useState(initialColor);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [recentColors, setRecentColors] = useState<string[]>([
    '#2dd4bf', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#10b981', '#ec4899', '#06b6d4'
  ]);

  // Color calculations
  const rgb = hexToRgb(selectedColor);
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  const cmyk = rgbToCmyk(rgb.r, rgb.g, rgb.b);
  const luminance = getLuminance(rgb.r, rgb.g, rgb.b);
  const contrastWhite = getContrastRatio(luminance, 1);
  const contrastBlack = getContrastRatio(luminance, 0);

  const formats: ColorFormat[] = [
    { label: 'RGB', value: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`, key: 'rgb' },
    { label: 'HSL', value: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`, key: 'hsl' },
    { label: 'CMYK', value: `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`, key: 'cmyk' },
  ];

  const copyToClipboard = useCallback((value: string, key: string) => {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  }, []);

  const handleSelectRecent = (color: string) => {
    setSelectedColor(color);
  };

  const handlePinColor = () => {
    if (!recentColors.includes(selectedColor)) {
      setRecentColors(prev => [selectedColor, ...prev.slice(0, 7)]);
    }
  };

  // Keyboard handling
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Click outside handling
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('[data-color-picker-window]')) {
        onClose();
      }
    };

    // Delay to prevent immediate close
    const timer = setTimeout(() => {
      document.addEventListener('click', handleClickOutside);
    }, 100);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const wcagAA = contrastWhite >= 4.5 || contrastBlack >= 4.5;
  const wcagAAA = contrastWhite >= 7 || contrastBlack >= 7;

  // Determine if text should be light or dark on this color
  const textOnColor = luminance > 0.5 ? 'text-gray-900' : 'text-white';
  const needsBorder = luminance > 0.85;

  return (
    <TooltipProvider delayDuration={300}>
      <div
        data-color-picker-window
        className="fixed z-[9999] animate-scale-in"
        style={{
          top: position?.y ?? '50%',
          left: position?.x ?? '50%',
          transform: position ? 'translate(8px, 8px)' : 'translate(-50%, -50%)',
        }}
      >
        <div 
          className={cn(
            "w-[280px] bg-popover border border-border/60 overflow-hidden",
            "shadow-lg backdrop-blur-sm"
          )}
          style={{ borderRadius: `${popupRadius}px` }}
        >
          {/* Color Preview Section */}
          <div className="p-4 flex items-center gap-4">
            <div
              className={cn(
                "w-16 h-16 rounded-full flex-shrink-0 transition-all",
                needsBorder && "ring-1 ring-border"
              )}
              style={{ 
                backgroundColor: selectedColor,
                boxShadow: `0 4px 20px -4px ${selectedColor}60`
              }}
            />
            <div className="flex-1 min-w-0">
              {/* Primary HEX Value */}
              <button
                onClick={() => copyToClipboard(selectedColor.toUpperCase(), 'hex')}
                className="group flex items-center gap-2 w-full"
              >
                <span className="text-xl font-bold font-mono text-foreground tracking-tight">
                  {selectedColor.toUpperCase()}
                </span>
                {copiedKey === 'hex' ? (
                  <Check className="w-4 h-4 text-success flex-shrink-0" />
                ) : (
                  <Copy className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                )}
              </button>
              <p className="text-xs text-muted-foreground mt-1">
                Click to copy
              </p>
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-border/50 mx-4" />

          {/* Color Formats Grid */}
          <div className="p-3 space-y-1">
            {formats.map((format) => (
              <button
                key={format.key}
                onClick={() => copyToClipboard(format.value, format.key)}
                className="group w-full flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-muted/50 transition-colors"
              >
                <span className="text-xs font-medium text-muted-foreground w-12 text-left">
                  {format.label}
                </span>
                <span className="text-sm font-mono text-foreground flex-1 text-left">
                  {format.value}
                </span>
                {copiedKey === format.key ? (
                  <Check className="w-3.5 h-3.5 text-success flex-shrink-0" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                )}
              </button>
            ))}
          </div>

          {/* Divider */}
          <div className="h-px bg-border/50 mx-4" />

          {/* Designer Info Section */}
          <div className="px-4 py-3">
            <div className="grid grid-cols-2 gap-2 text-xs">
              {/* Luminance */}
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Brightness</span>
                <span className="font-mono text-foreground">{Math.round(luminance * 100)}%</span>
              </div>

              {/* Contrast vs White */}
              <div className="flex items-center gap-1.5">
                <Sun className="w-3 h-3 text-muted-foreground" />
                <span className="font-mono text-foreground">{contrastWhite.toFixed(1)}:1</span>
              </div>

              {/* WCAG Indicators */}
              <div className="flex items-center gap-1.5">
                {wcagAAA ? (
                  <CircleCheck className="w-3 h-3 text-success" />
                ) : wcagAA ? (
                  <CircleCheck className="w-3 h-3 text-warning" />
                ) : (
                  <CircleAlert className="w-3 h-3 text-destructive" />
                )}
                <span className={cn(
                  "font-medium",
                  wcagAAA ? "text-success" : wcagAA ? "text-warning" : "text-destructive"
                )}>
                  {wcagAAA ? 'AAA' : wcagAA ? 'AA' : 'Fail'}
                </span>
              </div>

              {/* Contrast vs Black */}
              <div className="flex items-center gap-1.5">
                <Moon className="w-3 h-3 text-muted-foreground" />
                <span className="font-mono text-foreground">{contrastBlack.toFixed(1)}:1</span>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-border/50 mx-4" />

          {/* Recent Colors Row */}
          <div className="px-4 py-3">
            <div className="flex items-center gap-1.5">
              {recentColors.slice(0, 8).map((color, idx) => (
                <Tooltip key={`${color}-${idx}`}>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => handleSelectRecent(color)}
                      className={cn(
                        "w-6 h-6 rounded-md transition-all hover:scale-110",
                        color === selectedColor && "ring-2 ring-primary ring-offset-1 ring-offset-popover",
                        getLuminance(...Object.values(hexToRgb(color)) as [number, number, number]) > 0.85 && "ring-1 ring-border"
                      )}
                      style={{ backgroundColor: color }}
                    />
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="text-xs font-mono">
                    {color.toUpperCase()}
                  </TooltipContent>
                </Tooltip>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-border/50" />

          {/* Quick Actions */}
          <div className="flex items-center justify-end gap-1 px-3 py-2 bg-muted/30">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => copyToClipboard(selectedColor.toUpperCase(), 'hex-quick')}
                  className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                >
                  {copiedKey === 'hex-quick' ? (
                    <Check className="w-4 h-4 text-success" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">Copy HEX</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={handlePinColor}
                  className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                >
                  <Pin className="w-4 h-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">Pin color</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">Close</TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
