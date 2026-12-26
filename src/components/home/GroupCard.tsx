
import { ArrowRight } from "lucide-react";
import AvatarStack from "../common/AvatarStack";

export interface Group {
  id: string;
  name: string;
  members: number;
  colors: string[];
}

interface GroupCardProps {
  group: Group;
  onClick?: () => void;
}

function GroupCard({ group, onClick }: GroupCardProps) {
  return (
    <button
      type="button"
      className="group-card"
      onClick={onClick}
    >
      <AvatarStack colors={group.colors} />

      <div className="group-card-info">
        <h3 className="su-h">{group.name}</h3>
        <p>{group.members} members</p>
      </div>

      <ArrowRight
        className="group-card-arrow"
        size={20}
        aria-hidden="true"
      />
    </button>
  );
}

export default GroupCard;
