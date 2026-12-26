
import { ArrowRight } from "lucide-react";

export interface Event {
  id: string;
  name: string;
  location: string;
  groupName: string;
  going: number;
  date: string;
  startTime: string;
  endTime?: string;
}

interface EventCardProps {
  event: Event;
  onClick?: () => void;
}

function formatTimeRange(startTime: string, endTime?: string) {
  if (!endTime) return startTime;

  const formatTime = (time: string) => {
    const [hour, minute] = time.split(":").map(Number);
    const period = hour >= 12 ? "PM" : "AM";
    const formattedHour = hour % 12 || 12;
    const formattedMinute =
      minute === 0 ? "" : `:${String(minute).padStart(2, "0")}`;

    return `${formattedHour}${formattedMinute} ${period}`;
  };

  return `${formatTime(startTime)} – ${formatTime(endTime)}`;
}

function EventCard({ event, onClick }: EventCardProps) {
  const dateParts = event.date.match(
    /^(\w+),\s+(\w+)\s+(\d+)$/
  );

  const weekday = dateParts?.[1].slice(0, 3) ?? "";
  const day = dateParts?.[3] ?? "";

  return (
    <article className="su-card su-card--pad event-card">
      <div className="event-card-content">
        <div className="event-date">
          <span className="event-date-day">{weekday}</span>
          <span className="event-date-number">{day}</span>
        </div>

        <div className="event-card-info">
          <h3 className="su-h event-card-title">{event.name}</h3>
          <p className="event-card-subtitle">
            {formatTimeRange(event.startTime, event.endTime)}
            {" · "}
            {event.groupName}
          </p>
        </div>

        <button
          type="button"
          className="event-card-arrow"
          onClick={onClick}
          aria-label={`View ${event.name}`}
        >
          <ArrowRight size={19} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

export default EventCard;
