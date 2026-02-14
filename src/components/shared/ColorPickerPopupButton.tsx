import { useState } from 'react';
import { Pipette } from 'lucide-react';
import { ColorPickerWindow } from '@/components/color-picker/ColorPickerWindow';

export function ColorPickerPopupButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-20 z-50 w-12 h-12 rounded-full bg-accent text-accent-foreground shadow-lg hover:bg-accent/90 transition-all flex items-center justify-center"
        title="Open Color Picker"
      >
        <Pipette className="w-5 h-5" />
      </button>
      <ColorPickerWindow
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
}
