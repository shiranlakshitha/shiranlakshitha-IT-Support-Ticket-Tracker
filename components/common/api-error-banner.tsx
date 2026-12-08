import { AlertCircle, RotateCcw } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export function ApiErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <Alert
      variant="destructive"
      className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-card p-4"
    >
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <AlertCircle className="size-4 shrink-0" />
        <AlertDescription>{message}</AlertDescription>
      </div>
      {onRetry && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="h-8 shrink-0 cursor-pointer rounded-full border-border px-3 text-xs shadow-none"
        >
          <RotateCcw className="size-3.5" />
          Retry
        </Button>
      )}
    </Alert>
  );
}
