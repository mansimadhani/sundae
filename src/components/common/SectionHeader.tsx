
import { ArrowRight } from "lucide-react";

interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}

function SectionHeader({
  title,
  actionLabel = "View all",
  onAction,
}: SectionHeaderProps) {
  return (
    <div className="section-header">
      <h2>{title}</h2>

      {actionLabel && (
        <button className="section-action" onClick={onAction}>
          {actionLabel}
          <ArrowRight size={15} />
        </button>
      )}
    </div>
  );
}

export default SectionHeader;
