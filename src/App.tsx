
import { useState } from "react";
import BottomNav, { type Page } from "./components/common/BottomNav";
import Sidebar from "./components/common/Sidebar";
import GroupModal from "./components/groups/GroupModal";
import type { Group } from "./components/home/GroupCard";
import Home from "./pages/Home";
import GroupDetails from "./pages/GroupDetails";

type AppGroup = Group & {
  inviteCode: string;
};

// Temporary demo invitation directory.
const demoInvites: AppGroup[] = [
  {
    id: "invite-1",
    name: "coffee friends",
    members: 3,
    colors: ["#E8A07C", "#596A42"],
    inviteCode: "CAFE42",
  },
];

function App() {
  const [activePage, setActivePage] = useState<Page>("Home");

  const [groups, setGroups] = useState<AppGroup[]>([
    {
      id: "1",
      name: "group 1",
      members: 5,
      colors: ["#DCE1C2", "#596A42"],
      inviteCode: "GROUP1",
    },
    {
      id: "2",
      name: "weekend crew",
      members: 4,
      colors: ["#DCE1C2", "#596A42"],
      inviteCode: "WEEKND",
    },
    {
      id: "3",
      name: "food friends",
      members: 6,
      colors: ["#E8A07C", "#596A42"],
      inviteCode: "FOOD22",
    },
  ]);

  const [selectedGroup, setSelectedGroup] =
    useState<AppGroup | null>(null);

  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);

  // Navigate between the main pages.
  const handleNavigate = (page: Page) => {
    setSelectedGroup(null);
    setActivePage(page);
  };

  // Add a newly created group with its default colors.
  const handleCreateGroup = (newGroup: {
    id: string;
    name: string;
    members: number;
    inviteCode: string;
  }) => {
    const group: AppGroup = {
      ...newGroup,
      colors: ["#DCE1C2", "#596A42"],
    };

    setGroups((current) => [...current, group]);
    setSelectedGroup(group);
  };

  // Check an invite code without joining the group.
  const handleLookupGroup = (code: string) => {
    const group = demoInvites.find(
      (item) => item.inviteCode === code.trim().toUpperCase()
    );

    if (!group) {
      return {
        success: false,
        message: "We couldn't find a group with that invite code.",
      };
    }

    if (groups.some((item) => item.id === group.id)) {
      return {
        success: false,
        message: "You're already a member of this group!",
      };
    }

    return {
      success: true,
      message: group.name,
    };
  };

  // Add the group after the user confirms.
  const handleJoinGroup = (code: string) => {
    const group = demoInvites.find(
      (item) => item.inviteCode === code.trim().toUpperCase()
    );

    if (!group) {
      return {
        success: false,
        message: "We couldn't find that group.",
      };
    }

    if (groups.some((item) => item.id === group.id)) {
      return {
        success: false,
        message: "You're already a member of this group!",
      };
    }

    const joinedGroup = {
      ...group,
      members: group.members + 1,
    };

    setGroups((current) => [...current, joinedGroup]);
    setSelectedGroup(joinedGroup);

    return {
      success: true,
      message: `You've joined ${group.name}!`,
    };
  };

  return (
    <div className="app">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
      />

      <main className="main-content">
        {selectedGroup ? (
          <GroupDetails
            groupName={selectedGroup.name}
            memberCount={selectedGroup.members}
            inviteCode={selectedGroup.inviteCode}
            onBack={() => setSelectedGroup(null)}
          />
        ) : (
          <>
            {activePage === "Home" && (
              <Home
                groups={groups}
                onOpenGroup={setSelectedGroup}
                onAddGroup={() => setIsGroupModalOpen(true)}
              />
            )}

            {activePage === "Ideas" && (
              <div className="placeholder-page">
                <h1>my ideas</h1>
                <p>Your saved activities and places.</p>
              </div>
            )}

            {activePage === "Profile" && (
              <div className="placeholder-page">
                <h1>my profile</h1>
                <p>Your personal details and availability.</p>
              </div>
            )}
          </>
        )}
      </main>

      <BottomNav
        activePage={activePage}
        onNavigate={handleNavigate}
      />

      {isGroupModalOpen && (
        <GroupModal
          onClose={() => setIsGroupModalOpen(false)}
          onCreate={handleCreateGroup}
          onLookup={handleLookupGroup}
          onJoin={handleJoinGroup}
        />
      )}
    </div>
  );
}

export default App;
