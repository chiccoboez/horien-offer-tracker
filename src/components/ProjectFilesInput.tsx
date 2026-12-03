import { Download, Paperclip, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { openAttachment } from "@/lib/attachments";
import type { ProjectFile } from "@/lib/offers";

export function ProjectFilesInput({ files, pendingFiles, onFilesChange, onPendingChange }: {
  files: ProjectFile[];
  pendingFiles: File[];
  onFilesChange: (files: ProjectFile[]) => void;
  onPendingChange: (files: File[]) => void;
}) {
  return <div className="space-y-2">
    <Label htmlFor="offer-project-files" className="flex items-center gap-2"><Paperclip className="h-4 w-4" />File di progetto</Label>
    <Input id="offer-project-files" type="file" multiple onChange={(e) => {
      onPendingChange([...pendingFiles, ...Array.from(e.target.files ?? [])]);
      e.target.value = "";
    }} />
    <p className="text-xs text-muted-foreground">Puoi selezionare più file. I nuovi file vengono caricati quando salvi l'offerta.</p>
    {files.length === 0 && pendingFiles.length === 0 && <p className="text-sm text-muted-foreground">Nessun file di progetto.</p>}
    <ul className="space-y-1.5">
      {files.map((file) => <li key={file.url} className="flex items-center gap-2 rounded-md border border-border p-2 text-sm">
        <Button type="button" variant="ghost" size="sm" className="min-w-0 flex-1 justify-start" onClick={() => openAttachment(file.url).catch(() => toast.error("Impossibile aprire il file"))}><Download className="h-4 w-4 shrink-0" /><span className="truncate">{file.name}</span></Button>
        <Button type="button" variant="ghost" size="icon" aria-label={`Rimuovi ${file.name}`} onClick={() => onFilesChange(files.filter((f) => f.url !== file.url))}><X className="h-4 w-4" /></Button>
      </li>)}
      {pendingFiles.map((file, index) => <li key={`${file.name}-${file.lastModified}-${index}`} className="flex items-center gap-2 rounded-md border border-dashed border-border p-2 text-sm">
        <span className="min-w-0 flex-1 truncate px-2 text-muted-foreground">{file.name} — da caricare</span>
        <Button type="button" variant="ghost" size="icon" aria-label={`Rimuovi nuovo file ${file.name}`} onClick={() => onPendingChange(pendingFiles.filter((_, i) => i !== index))}><X className="h-4 w-4" /></Button>
      </li>)}
    </ul>
  </div>;
}
