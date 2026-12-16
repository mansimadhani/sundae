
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
    <button className="group-card" onClick={onClick}>
      <AvatarStack colors={group.colors} />

      <div className="group-card-info">
        <h3>{group.name}</h3>
        <p>{group.members} members</p>
      </div>

      <ArrowRight className="group-card-arrow" size={22} />
    </button>
  );
}

export default GroupCard;
