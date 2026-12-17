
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
  },
  {
    id: "2",
    name: "sunset picnic",
    location: "Zilker Park • Austin, TX",
    groupName: "weekend crew",
    going: 4,
    date: "Sunday, December 21",
  },
];

function Home({
  firstName,
  groups,
  onOpenGroup,
  onAddGroup,
}: HomeProps) {
  return (
    <div className="home-page">
      <header className="home-header">
        <Logo size="large" />
        <h1 className="page-title">hello, {firstName}!</h1>
      </header>

      <section className="home-section">
        <SectionHeader title="upcoming events" />
        <div className="event-list">
          {upcomingEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onClick={() => console.log("Open event:", event.id)}
            />
          ))}
        </div>
      </section>

      <section className="home-section">
        <SectionHeader title="my groups" />
        <div className="group-list">
          {groups.map((group) => (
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
