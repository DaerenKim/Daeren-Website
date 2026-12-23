import { createContext, MouseEvent, ReactNode, useCallback, useContext, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ArrowUpRight, Download, Loader2, X } from "lucide-react";

const DRIVE_ID = "1dntqFqPre-c5AnWhsQXDb62l6vqkly60";
export const RESUME_URL = `https://drive.google.com/file/d/${DRIVE_ID}/view?usp=sharing`;
const PREVIEW_URL = `https://drive.google.com/file/d/${DRIVE_ID}/preview`;
const DOWNLOAD_URL = `https://drive.google.com/uc?export=download&id=${DRIVE_ID}`;

const ResumeContext = createContext<() => void>(() => {});

/**
 * Click handler for resume links: opens the in-page viewer, but lets
 * cmd/ctrl/shift/middle-click fall through to open Drive in a new tab.
 */
export function useResume() {
  const open = useContext(ResumeContext);
  return useCallback(
    (e: MouseEvent<HTMLElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      open();
    },
    [open]
  );
}

export function ResumeProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const show = useCallback(() => setOpen(true), []);

  return (
    <ResumeContext.Provider value={show}>
      {children}
      <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0" />
          <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-[80] flex h-[92dvh] w-[min(920px,calc(100vw-24px))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border bg-background shadow-2xl duration-300 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95">
            <div className="flex items-center gap-3 border-b px-4 py-3 md:px-5">
              <DialogPrimitive.Title className="font-semibold">Resume</DialogPrimitive.Title>
              <DialogPrimitive.Description className="sr-only">
                Daeren Kim's resume
              </DialogPrimitive.Description>
              <div className="ml-auto flex items-center gap-2">
                <a
                  href={DOWNLOAD_URL}
                  className="icon-btn"
                  aria-label="Download resume"
                  title="Download"
                >
                  <Download className="h-4 w-4" />
                </a>
                <a
                  href={RESUME_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="icon-btn"
                  aria-label="Open resume in new tab"
                  title="Open in new tab"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <DialogPrimitive.Close className="icon-btn" aria-label="Close">
                  <X className="h-4 w-4" />
                </DialogPrimitive.Close>
              </div>
            </div>
            <div className="relative flex-1 bg-card">
              {!loaded && (
                <div className="absolute inset-0 grid place-items-center text-muted-foreground">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              )}
              <iframe
                src={PREVIEW_URL}
                title="Daeren Kim resume"
                className="relative h-full w-full"
                allow="autoplay"
                onLoad={() => setLoaded(true)}
              />
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </ResumeContext.Provider>
  );
}
