
interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  size?: "default" | "large";
}

function SectionHeader({
  title,
  size = "default",
}: SectionHeaderProps) {
  return (
    <div
      className={`su-sec-h section-header ${
        size === "large" ? "section-header-large" : ""
      }`}
    >
      <h2 className="su-h">{title}</h2>
    </div>
  );
}

export default SectionHeader;
