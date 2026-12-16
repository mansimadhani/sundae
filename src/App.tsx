
import { useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signOut,
  type User,
} from "firebase/auth";
import { auth } from "./firebase";

import Auth from "./components/auth/Auth";
import BottomNav, { type Page } from "./components/common/BottomNav";
import Sidebar from "./components/common/Sidebar";
import GroupModal from "./components/groups/GroupModal";
import Home from "./pages/Home";
import GroupDetails from "./pages/GroupDetails";

import {
  createGroup,
  lookupGroup,
  joinGroup,
  getUserGroups,
  type AppGroup,
} from "./services/groupService";

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [activePage, setActivePage] = useState<Page>("Home");

  const [groups, setGroups] = useState<AppGroup[]>([]);
  const [groupsLoading, setGroupsLoading] = useState(false);
  const [groupsError, setGroupsError] = useState("");

  const [selectedGroup, setSelectedGroup] =
    useState<AppGroup | null>(null);

  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);

  // Listen for login and logout changes.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });

    return unsubscribe;
  }, []);

  // Load the groups belonging to the signed-in user.
  useEffect(() => {
    if (!user) {
      setGroups([]);
      setSelectedGroup(null);
      return;
    }

    let active = true;

    setGroupsLoading(true);
    setGroupsError("");

    getUserGroups(user.uid)
      .then((loadedGroups) => {
        if (active) {
          setGroups(loadedGroups);
        }
      })
      .catch((error) => {
        if (active) {
          setGroupsError(
            error instanceof Error
              ? error.message
              : "Couldn't load your groups."
          );
        }
      })
      .finally(() => {
        if (active) {
          setGroupsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [user]);

  // Navigate between the main pages.
  const handleNavigate = (page: Page) => {
    setSelectedGroup(null);
    setActivePage(page);
  };

  // Create a group in Firestore.
  const handleCreateGroup = async (name: string) => {
    if (!user) {
      throw new Error("Please sign in to create a group.");
    }

    const group = await createGroup(name, user.uid);

    setGroups((current) => [...current, group]);
    setSelectedGroup(group);

    return group;
  };

  // Look up an invite code without joining the group.
  const handleLookupGroup = async (code: string) => {
    if (!user) {
      throw new Error("Please sign in to join a group.");
    }

    return await lookupGroup(code, user.uid);
  };

  // Join a group after the user confirms it.
  const handleJoinGroup = async (code: string) => {
    if (!user) {
      throw new Error("Please sign in to join a group.");
    }

    const group = await joinGroup(code, user.uid);

    setGroups((current) => [...current, group]);
    setSelectedGroup(group);

    return group;
  };

  // Wait until Firebase checks whether a user is signed in.
  if (authLoading) {
    return <div className="auth-page">loading sundae...</div>;
  }

  // Show login or signup when the user is signed out.
  if (!user) {
    return <Auth />;
  }

  return (
    <div className="app">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
      />

      <main className="main-content">
        {groupsLoading ? (
          <div className="placeholder-page">
            <p>loading your groups...</p>
          </div>
        ) : groupsError ? (
          <div className="placeholder-page">
            <h1>couldn't load your groups</h1>
            <p>{groupsError}</p>
          </div>
        ) : selectedGroup ? (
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
                <p>{user.email}</p>

                <button
                  className="auth-signout-button"
                  onClick={() => signOut(auth)}
                >
                  sign out
                </button>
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
