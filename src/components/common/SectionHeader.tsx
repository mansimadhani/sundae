
import { ArrowRight } from "lucide-react";

interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  size?: "default" | "large";
}

function SectionHeader({
  title,
  actionLabel = "View all",
  onAction,
  size = "default",
}: SectionHeaderProps) {
  return (
    <div className={`section-header ${size === "large" ? "section-header-large" : ""}`}>
      <h2>{title}</h2>
    </div>
  );
}

export default SectionHeader;
