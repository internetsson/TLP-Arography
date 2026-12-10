import { Minus, Moon, Plus, Sun, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { book } from "@/data/book";
import type { ReadingState } from "@/types/book";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  state: ReadingState;
  parallelAvailable: boolean;
  onUpdate: (patch: Partial<ReadingState>) => void;
};

export function SettingsDialog({ open, onOpenChange, state, parallelAvailable, onUpdate }: Props) {
  const percent = Math.round(state.fontSize * 100);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="settings-dialog" showCloseButton={false}>
        <div className="panel-heading">
          <div>
            <DialogTitle>Reading settings</DialogTitle>
            <DialogDescription>Size, colour and version. Saved in this browser.</DialogDescription>
          </div>
          <button className="icon-control" type="button" onClick={() => onOpenChange(false)} aria-label="Close reading settings">
            <X aria-hidden="true" size={19} strokeWidth={1.5} />
          </button>
        </div>

        <section className="setting-group" aria-labelledby="text-size-label">
          <div className="setting-label-row">
            <h3 id="text-size-label">Text size</h3>
            <output aria-live="polite">{percent}%</output>
          </div>
          <div className="size-stepper">
            <button
              type="button"
              onClick={() => onUpdate({ fontSize: Math.max(0.9, Number((state.fontSize - 0.05).toFixed(2))) })}
              disabled={state.fontSize <= 0.9}
              aria-label="Decrease text size"
            >
              <Minus aria-hidden="true" size={18} />
            </button>
            <div className="size-sample" aria-hidden="true">A</div>
            <button
              type="button"
              onClick={() => onUpdate({ fontSize: Math.min(1.25, Number((state.fontSize + 0.05).toFixed(2))) })}
              disabled={state.fontSize >= 1.25}
              aria-label="Increase text size"
            >
              <Plus aria-hidden="true" size={18} />
            </button>
          </div>
          {percent !== 100 && (
            <button className="quiet-link" type="button" onClick={() => onUpdate({ fontSize: 1 })}>
              Reset to 100%
            </button>
          )}
        </section>

        <section className="setting-group" aria-labelledby="mode-label">
          <h3 id="mode-label">Reading mode</h3>
          <div className="setting-segments">
            <button type="button" onClick={() => onUpdate({ theme: "light" })} aria-pressed={state.theme === "light"}>
              <Sun aria-hidden="true" size={17} /> Light
            </button>
            <button type="button" onClick={() => onUpdate({ theme: "dark" })} aria-pressed={state.theme === "dark"}>
              <Moon aria-hidden="true" size={17} /> Dark
            </button>
          </div>
        </section>

        <section className="setting-group" aria-labelledby="version-label">
          <h3 id="version-label">Text version</h3>
          <div className="version-options">
            {book.meta.versions.map((version) => (
              <button
                key={version.id}
                type="button"
                onClick={() => onUpdate({ version: version.id })}
                aria-pressed={state.version === version.id}
              >
                <span>{version.label}</span>
                <small>{version.credit}</small>
              </button>
            ))}
          </div>
        </section>

        <section className="setting-group" aria-labelledby="layout-label">
          <h3 id="layout-label">Reading layout</h3>
          <div className="setting-segments">
            <button
              type="button"
              onClick={() => onUpdate({ parallel: false })}
              aria-pressed={!parallelAvailable || !state.parallel}
            >
              Single
            </button>
            <button
              type="button"
              onClick={() => onUpdate({ parallel: true })}
              aria-pressed={parallelAvailable && state.parallel}
              disabled={!parallelAvailable}
              aria-describedby="parallel-note"
            >
              Side by side
            </button>
          </div>
          <p className="setting-note" id="parallel-note">
            {parallelAvailable
              ? "Shows the German and both English translations next to each other."
              : "Side-by-side reading needs a wider window, at least 1024 pixels. On smaller screens, switch versions with the selector under the header."}
          </p>
        </section>

        <p className="save-status">Bookmarks and settings stay on this device. Clearing your browser data removes them.</p>
      </DialogContent>
    </Dialog>
  );
}
