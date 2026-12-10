import { X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { book } from "@/data/book";

type Props = {
  noteId: string | null;
  onClose: () => void;
};

export function FootnoteDialog({ noteId, onClose }: Props) {
  const note = noteId ? book.footnotes[noteId] : null;
  const version = note ? book.meta.versions.find((item) => item.id === note.version) : null;
  return (
    <Dialog open={Boolean(note)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="footnote-dialog" showCloseButton={false}>
        <div className="panel-heading">
          <div>
            <DialogTitle>Footnote</DialogTitle>
            <DialogDescription>{version?.label ?? "Source note"}</DialogDescription>
          </div>
          <button className="icon-control" type="button" onClick={onClose} aria-label="Close footnote">
            <X aria-hidden="true" size={19} strokeWidth={1.5} />
          </button>
        </div>
        {note && (
          <div
            className="source-content footnote-content"
            lang={version?.language}
            dangerouslySetInnerHTML={{ __html: note.html }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
