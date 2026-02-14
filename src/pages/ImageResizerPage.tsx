import { useState } from 'react';
import { Switch } from '@/components/ui/switch';
import { ImageDown, Upload, Trash2, Download } from 'lucide-react';

const presetSizes = [
  { id: 'small', name: 'Small', width: 640, height: 480 },
  { id: 'medium', name: 'Medium', width: 1280, height: 720 },
  { id: 'large', name: 'Large', width: 1920, height: 1080 },
  { id: 'custom', name: 'Custom', width: null, height: null },
];

export function ImageResizerPage() {
  const [enabled, setEnabled] = useState(true);
  const [selectedSize, setSelectedSize] = useState('medium');
  const [files, setFiles] = useState<string[]>([]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
          <ImageDown className="w-7 h-7 text-primary" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-foreground">Image Resizer</h1>
            <Switch checked={enabled} onCheckedChange={setEnabled} className="data-[state=checked]:bg-primary" />
          </div>
          <p className="text-muted-foreground mt-1">
            Batch resize images with presets or custom dimensions
          </p>
        </div>
      </div>

      {/* Drop Zone */}
      <div className="tool-card">
        <div className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-primary/50 transition-colors cursor-pointer">
          <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mx-auto mb-4">
            <Upload className="w-6 h-6 text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-foreground mb-1">Drop images here</h3>
          <p className="text-sm text-muted-foreground">or click to browse files</p>
          <p className="text-xs text-muted-foreground mt-2">PNG, JPG, WebP up to 10MB each</p>
        </div>
      </div>

      {/* Size Presets */}
      <div className="space-y-4">
        <h2 className="section-title">Target Size</h2>

        <div className="grid grid-cols-4 gap-3">
          {presetSizes.map((size) => (
            <button
              key={size.id}
              onClick={() => setSelectedSize(size.id)}
              className={`p-4 rounded-xl border-2 text-center transition-all ${
                selectedSize === size.id
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-muted-foreground/30'
              }`}
            >
              <p className="font-medium text-foreground">{size.name}</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {size.width ? `${size.width}×${size.height}` : 'Set dimensions'}
              </p>
            </button>
          ))}
        </div>

        {selectedSize === 'custom' && (
          <div className="flex gap-4 mt-4">
            <div className="flex-1">
              <label className="text-sm font-medium text-foreground mb-2 block">Width</label>
              <input
                type="number"
                placeholder="1920"
                className="input-field"
              />
            </div>
            <div className="flex-1">
              <label className="text-sm font-medium text-foreground mb-2 block">Height</label>
              <input
                type="number"
                placeholder="1080"
                className="input-field"
              />
            </div>
          </div>
        )}
      </div>

      {/* Options */}
      <div className="space-y-4">
        <h2 className="section-title">Output Options</h2>

        <div className="tool-card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Maintain Aspect Ratio</h4>
              <p className="text-sm text-muted-foreground">Avoid image distortion</p>
            </div>
            <Switch defaultChecked className="data-[state=checked]:bg-primary" />
          </div>

          <div className="h-px bg-border" />

          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Output Format</h4>
              <p className="text-sm text-muted-foreground">Convert images to format</p>
            </div>
            <select className="px-3 py-2 rounded-lg bg-muted border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
              <option>Same as input</option>
              <option>PNG</option>
              <option>JPG</option>
              <option>WebP</option>
            </select>
          </div>

          <div className="h-px bg-border" />

          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Quality</h4>
              <p className="text-sm text-muted-foreground">Compression level for output</p>
            </div>
            <select className="px-3 py-2 rounded-lg bg-muted border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
              <option>High (90%)</option>
              <option>Medium (75%)</option>
              <option>Low (50%)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Integration */}
      <div className="tool-card">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-medium text-foreground">Right-click Integration</h4>
            <p className="text-sm text-muted-foreground">Add "Resize with WayToys" to context menu</p>
          </div>
          <Switch defaultChecked className="data-[state=checked]:bg-primary" />
        </div>
      </div>
    </div>
  );
}
