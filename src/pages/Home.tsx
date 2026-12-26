
import { useState } from "react";
import { ChevronDown } from "lucide-react";

import Logo from "../components/common/Logo";
import SectionHeader from "../components/common/SectionHeader";
import EventCard, {
  type Event,
} from "../components/home/EventCard";
import GroupCard, {
  type Group,
} from "../components/home/GroupCard";

interface HomeProps {
  firstName: string;
  groups: (Group & { inviteCode: string })[];
  onOpenGroup: (group: Group & { inviteCode: string }) => void;
  onAddGroup: () => void;
}

const upcomingEvents: Event[] = [
  {
    id: "1",
    name: "pottery painting",
    location: "Mud Studio • Austin, TX",
    groupName: "group 1",
    going: 5,
    date: "Saturday, December 20",
    startTime: "14:00",
    endTime: "16:00",
  },
  {
    id: "2",
    name: "sunset picnic",
    location: "Zilker Park • Austin, TX",
    groupName: "weekend crew",
    going: 4,
    date: "Sunday, December 21",
    startTime: "17:30",
    endTime: "19:00",
  },
  {
    id: "3",
    name: "sunset picnic",
    location: "Zilker Park • Austin, TX",
    groupName: "weekend crew",
    going: 4,
    date: "Sunday, December 21",
    startTime: "17:30",
    endTime: "19:00",
  },
  {
    id: "4",
    name: "sunset picnic",
    location: "Zilker Park • Austin, TX",
    groupName: "weekend crew",
    going: 4,
    date: "Sunday, December 21",
    startTime: "17:30",
    endTime: "19:00",
  }
];

const INITIAL_VISIBLE_COUNT = 3;

function Home({
  firstName,
  groups,
  onOpenGroup,
  onAddGroup,
}: HomeProps) {
  const [showAllGroups, setShowAllGroups] = useState(false);
  const [showAllEvents, setShowAllEvents] = useState(false);

  const visibleGroups = showAllGroups
    ? groups
    : groups.slice(0, INITIAL_VISIBLE_COUNT);

  const visibleEvents = showAllEvents
    ? upcomingEvents
    : upcomingEvents.slice(0, INITIAL_VISIBLE_COUNT);

  return (
    <div className="home-page">
      <header className="home-header">
        <Logo size="large" />
        <h1 className="page-title">
  hello,{" "}
  <span className="home-greeting-name">
    {firstName}
    <svg
      className="home-greeting-squiggle"
      viewBox="0 0 220 18"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d="M3 11 C35 1, 55 17, 88 9 S145 2, 175 10 S205 13, 217 7" />
    </svg>
  </span>
  !
</h1>
      </header>

      {/* UPCOMING EVENTS */}
      <section className="home-section">
        <div className="home-section-heading">
          <SectionHeader title="upcoming events" />

          {upcomingEvents.length > INITIAL_VISIBLE_COUNT && (
            <button
              type="button"
              className="home-show-more"
              onClick={() => setShowAllEvents((current) => !current)}
              aria-expanded={showAllEvents}
            >
              {showAllEvents ? "show less" : "show all"}
              <ChevronDown
                size={16}
                className={showAllEvents ? "rotated" : ""}
              />
            </button>
          )}
        </div>

        <div className="event-list">
          {visibleEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onClick={() => console.log("Open event:", event.id)}
            />
          ))}
        </div>
      </section>

      {/* MY GROUPS */}
      <section className="home-section">
        <div className="home-section-heading">
          <SectionHeader title="my groups" />

          {groups.length > INITIAL_VISIBLE_COUNT && (
            <button
              type="button"
              className="home-show-more"
              onClick={() => setShowAllGroups((current) => !current)}
              aria-expanded={showAllGroups}
            >
              {showAllGroups ? "show less" : "show all"}
              <ChevronDown
                size={16}
                className={showAllGroups ? "rotated" : ""}
              />
            </button>
          )}
        </div>

        <div className="group-list">
          {visibleGroups.map((group) => (
            <GroupCard
              key={group.id}
              group={group}
              onClick={() => onOpenGroup(group)}
            />
          ))}
        </div>
      </section>

      <button className="add-group-button" onClick={onAddGroup}>
        add group
      </button>
    </div>
  );
}

export default Home;
