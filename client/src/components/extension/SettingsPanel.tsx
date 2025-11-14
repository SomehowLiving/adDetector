import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X } from "lucide-react";
import type { ExtensionSettings } from "@shared/schema";

interface SettingsPanelProps {
  isOpen: boolean;
  settings: ExtensionSettings;
  onClose: () => void;
  onUpdateSettings: (settings: ExtensionSettings) => void;
}

export function SettingsPanel({ 
  isOpen, 
  settings, 
  onClose, 
  onUpdateSettings 
}: SettingsPanelProps) {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[10000] flex items-center justify-center animate-fade-in"
      data-testid="overlay-settings"
      onClick={onClose}
    >
      <Card
        className="w-full max-w-md backdrop-blur-md bg-white dark:bg-gray-900 shadow-xl"
        onClick={(e) => e.stopPropagation()}
        data-testid="card-settings-panel"
      >
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
          <div>
            <CardTitle>Extension Settings</CardTitle>
            <CardDescription className="mt-1">
              Configure sponsor detection behavior
            </CardDescription>
          </div>
          <Button
            size="icon"
            variant="ghost"
            onClick={onClose}
            data-testid="button-close-settings"
          >
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5 flex-1">
                <Label htmlFor="auto-skip" className="text-sm font-medium">
                  Auto-skip sponsors
                </Label>
                <p className="text-xs text-muted-foreground">
                  Automatically skip detected sponsor segments
                </p>
              </div>
              <Switch
                id="auto-skip"
                checked={settings.autoSkip}
                onCheckedChange={(checked) =>
                  onUpdateSettings({ ...settings, autoSkip: checked })
                }
                data-testid="switch-auto-skip"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5 flex-1">
                <Label htmlFor="show-timeline" className="text-sm font-medium">
                  Timeline markers
                </Label>
                <p className="text-xs text-muted-foreground">
                  Show sponsor segments on video timeline
                </p>
              </div>
              <Switch
                id="show-timeline"
                checked={settings.showTimeline}
                onCheckedChange={(checked) =>
                  onUpdateSettings({ ...settings, showTimeline: checked })
                }
                data-testid="switch-show-timeline"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5 flex-1">
                <Label htmlFor="show-skip-button" className="text-sm font-medium">
                  Skip button
                </Label>
                <p className="text-xs text-muted-foreground">
                  Show skip button during sponsor segments
                </p>
              </div>
              <Switch
                id="show-skip-button"
                checked={settings.showSkipButton}
                onCheckedChange={(checked) =>
                  onUpdateSettings({ ...settings, showSkipButton: checked })
                }
                data-testid="switch-show-skip-button"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="sensitivity" className="text-sm font-medium">
                Detection sensitivity
              </Label>
              <Select
                value={settings.sensitivity}
                onValueChange={(value: 'low' | 'medium' | 'high') =>
                  onUpdateSettings({ ...settings, sensitivity: value })
                }
              >
                <SelectTrigger id="sensitivity" data-testid="select-sensitivity">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low" data-testid="option-sensitivity-low">
                    Low (fewer false positives)
                  </SelectItem>
                  <SelectItem value="medium" data-testid="option-sensitivity-medium">
                    Medium (balanced)
                  </SelectItem>
                  <SelectItem value="high" data-testid="option-sensitivity-high">
                    High (catch more sponsors)
                  </SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Higher sensitivity may detect more sponsors but increase false positives
              </p>
            </div>
          </div>

          <Button
            variant="default"
            className="w-full"
            onClick={onClose}
            data-testid="button-save-settings"
          >
            Save Settings
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
