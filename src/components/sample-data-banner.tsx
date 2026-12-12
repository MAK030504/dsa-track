import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function SampleDataBanner({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <Alert className="border-amber-500/40 bg-amber-500/10">
      <AlertTitle>Sample data mode</AlertTitle>
      <AlertDescription>
        No database is connected on this instance, so rankings use built-in demo
        data. When you publish the app, Cursor provisions Postgres automatically;
        connect organizers via the{" "}
        <code className="text-xs">ORGANIZER_EMAILS</code> secret and run
        synchronization against real NeetCode-linked repositories.
      </AlertDescription>
    </Alert>
  );
}