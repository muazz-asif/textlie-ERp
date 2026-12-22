import { Badge } from "@/components/ui/badge";

const map: Record<string, "secondary" | "success" | "warning" | "danger" | "default"> = {
  draft: "secondary",
  planned: "secondary",
  pending: "secondary",
  approved: "default",
  confirmed: "default",
  released: "default",
  posted: "success",
  received: "success",
  invoiced: "success",
  completed: "success",
  paid: "success",
  passed: "success",
  partial: "warning",
  in_progress: "warning",
  hold: "warning",
  rework: "warning",
  reversed: "danger",
  cancelled: "danger",
  failed: "danger",
};

export function StatusBadge({ status }: { status: string }) {
  const label = status.replaceAll("_", " ");
  return <Badge variant={map[status] ?? "outline"}>{label}</Badge>;
}
