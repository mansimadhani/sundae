
import { MapPin, ArrowRight } from "lucide-react";

export interface Event {
  id: string;
  name: string;
  location: string;
  groupName: string;
  going: number;
  date: string;
}

interface EventCardProps {
  event: Event;
  onClick?: () => void;
}

function EventCard({ event, onClick }: EventCardProps) {
  return (
    <div className="event-card">
      <div className="event-card-top">
        <h3>{event.name}</h3>
        <span className="going-pill">{event.going} going</span>
      </div>

      <p className="event-location">
        <MapPin size={14} />
        {event.location}
      </p>

      <p className="event-group">
        with {event.groupName}
      </p>

      <button className="view-plan-button" onClick={onClick}>
        View plan <ArrowRight size={16} />
      </button>
    </div>
  );
}

export default EventCard;
