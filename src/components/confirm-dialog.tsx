import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { useLanguage } from "../context/language-context";
import { Button } from "./button";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  /** Styles the confirm button as a destructive action. */
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Accessible confirmation modal built on Radix AlertDialog (focus trap, Escape and inert background included). */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { t } = useLanguage();

  return (
    <AlertDialog.Root open={open} onOpenChange={(next) => !next && onCancel()}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/40 print:hidden" />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 w-[min(26rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border bg-card p-0 text-card-foreground shadow-xl print:hidden">
          <div className="flex flex-col gap-4 p-6">
            <AlertDialog.Title className="text-lg font-semibold">{title}</AlertDialog.Title>
            <AlertDialog.Description className="text-sm text-muted-foreground">{message}</AlertDialog.Description>
            <div className="flex justify-end gap-2">
              <AlertDialog.Cancel asChild>
                <Button type="button">{t("cancel")}</Button>
              </AlertDialog.Cancel>
              <Button
                type="button"
                onClick={onConfirm}
                className={
                  destructive
                    ? "bg-destructive text-white border-destructive hover:bg-destructive! hover:text-white! hover:opacity-90"
                    : "bg-accent text-accent-foreground hover:bg-accent! hover:text-accent-foreground! hover:opacity-90"
                }
              >
                {confirmLabel ?? t("confirm")}
              </Button>
            </div>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
