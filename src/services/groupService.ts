
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";
import { db } from "../firebase";

export interface AppGroup {
  id: string;
  name: string;
  members: number;
  colors: string[];
  inviteCode: string;
}

export interface GroupSettings {
  name: string;
  location: string;
  radius: string;
  minimumVotes: string;
}

export interface GroupMember {
  userId: string;
  role: "owner" | "member";
  joinedAt: unknown;
}

const DEFAULT_COLORS = ["#DCE1C2", "#596A42"];

const DEFAULT_SETTINGS: GroupSettings = {
  name: "",
  location: "Austin, TX",
  radius: "8 miles",
  minimumVotes: "3 people",
};

// Generate a six-character invite code.
function generateInviteCode() {
  const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  return Array.from(
    { length: 6 },
    () => characters[Math.floor(Math.random() * characters.length)]
  ).join("");
}

// Create a group and add its creator as the first member.
export async function createGroup(
  name: string,
  userId: string
): Promise<AppGroup> {
  const groupRef = doc(collection(db, "groups"));
  let inviteCode = generateInviteCode();

  // Check that the invite code isn't already in use.
  while ((await getDoc(doc(db, "inviteCodes", inviteCode))).exists()) {
    inviteCode = generateInviteCode();
  }

  const memberRef = doc(db, "groups", groupRef.id, "members", userId);
  const userGroupRef = doc(db, "users", userId, "groups", groupRef.id);
  const inviteRef = doc(db, "inviteCodes", inviteCode);

  const batch = writeBatch(db);

  batch.set(groupRef, {
    name: name.trim(),
    inviteCode,
    createdBy: userId,
    createdAt: serverTimestamp(),
    colors: DEFAULT_COLORS,
    location: DEFAULT_SETTINGS.location,
    radius: DEFAULT_SETTINGS.radius,
    minimumVotes: DEFAULT_SETTINGS.minimumVotes,
  });

  batch.set(memberRef, {
    joinedAt: serverTimestamp(),
    role: "owner",
  });

  batch.set(userGroupRef, {
    joinedAt: serverTimestamp(),
  });

  batch.set(inviteRef, {
    groupId: groupRef.id,
    groupName: name.trim(),
    createdBy: userId,
    createdAt: serverTimestamp(),
  });

  await batch.commit();

  return {
    id: groupRef.id,
    name: name.trim(),
    members: 1,
    colors: DEFAULT_COLORS,
    inviteCode,
  };
}

// Find a group without joining it.
export async function lookupGroup(code: string, userId: string) {
  const inviteCode = code.trim().toUpperCase();
  const inviteRef = doc(db, "inviteCodes", inviteCode);
  const inviteSnapshot = await getDoc(inviteRef);

  if (!inviteSnapshot.exists()) {
    throw new Error("We couldn't find a group with that invite code.");
  }

  const invite = inviteSnapshot.data();
  const userGroupRef = doc(
    db,
    "users",
    userId,
    "groups",
    invite.groupId
  );
  const membership = await getDoc(userGroupRef);

  if (membership.exists()) {
    throw new Error("You're already a member of this group!");
  }

  return {
    id: invite.groupId as string,
    name: invite.groupName as string,
  };
}

// Add the user after they confirm the group.
export async function joinGroup(
  code: string,
  userId: string
): Promise<AppGroup> {
  const inviteCode = code.trim().toUpperCase();
  const inviteSnapshot = await getDoc(
    doc(db, "inviteCodes", inviteCode)
  );

  if (!inviteSnapshot.exists()) {
    throw new Error("We couldn't find that group.");
  }

  const invite = inviteSnapshot.data();
  const groupId = invite.groupId as string;

  const userGroupRef = doc(db, "users", userId, "groups", groupId);
  const membership = await getDoc(userGroupRef);

  if (membership.exists()) {
    throw new Error("You're already a member of this group!");
  }

  const memberRef = doc(db, "groups", groupId, "members", userId);
  const batch = writeBatch(db);

  batch.set(memberRef, {
    joinedAt: serverTimestamp(),
    role: "member",
  });

  batch.set(userGroupRef, {
    joinedAt: serverTimestamp(),
  });

  await batch.commit();

  const groupSnapshot = await getDoc(doc(db, "groups", groupId));

  if (!groupSnapshot.exists()) {
    throw new Error("This group is no longer available.");
  }

  const group = groupSnapshot.data();
  const membersSnapshot = await getDocs(
    collection(db, "groups", groupId, "members")
  );

  return {
    id: groupId,
    name: group.name,
    members: membersSnapshot.size,
    colors: group.colors ?? DEFAULT_COLORS,
    inviteCode: group.inviteCode,
  };
}

// Load the current settings for a group.
export async function getGroupSettings(
  groupId: string
): Promise<GroupSettings> {
  const groupSnapshot = await getDoc(doc(db, "groups", groupId));

  if (!groupSnapshot.exists()) {
    throw new Error("This group could not be found.");
  }

  const group = groupSnapshot.data();

  return {
    name: group.name ?? "",
    location: group.location ?? DEFAULT_SETTINGS.location,
    radius: group.radius ?? DEFAULT_SETTINGS.radius,
    minimumVotes:
      group.minimumVotes ?? DEFAULT_SETTINGS.minimumVotes,
  };
}

// Save group settings and keep the invite-code group name in sync.
export async function saveGroupSettings(
  groupId: string,
  inviteCode: string,
  settings: GroupSettings
): Promise<void> {
  const groupRef = doc(db, "groups", groupId);
  const inviteRef = doc(db, "inviteCodes", inviteCode);

  const updatedSettings = {
    name: settings.name.trim(),
    location: settings.location.trim(),
    radius: settings.radius,
    minimumVotes: settings.minimumVotes,
  };

  if (!updatedSettings.name) {
    throw new Error("Please enter a group name.");
  }

  const batch = writeBatch(db);

  batch.update(groupRef, updatedSettings);
  batch.update(inviteRef, {
    groupName: updatedSettings.name,
  });

  await batch.commit();
}

// Load the actual members of a group.
export async function getGroupMembers(
  groupId: string
): Promise<GroupMember[]> {
  const membersSnapshot = await getDocs(
    collection(db, "groups", groupId, "members")
  );

  return membersSnapshot.docs.map((memberDoc) => {
    const data = memberDoc.data();

    return {
      userId: memberDoc.id,
      role: data.role === "owner" ? "owner" : "member",
      joinedAt: data.joinedAt,
    };
  });
}

// Load all groups that belong to the signed-in user.
export async function getUserGroups(userId: string): Promise<AppGroup[]> {
  const userGroupsSnapshot = await getDocs(
    collection(db, "users", userId, "groups")
  );

  const groups = await Promise.all(
    userGroupsSnapshot.docs.map(async (userGroupDoc) => {
      const groupId = userGroupDoc.id;

      // Check whether the user is still an actual member.
      const membershipSnapshot = await getDoc(
        doc(db, "groups", groupId, "members", userId)
      );

      // Clean up stale group references after removal.
      if (!membershipSnapshot.exists()) {
        await deleteDoc(
          doc(db, "users", userId, "groups", groupId)
        );
        return null;
      }

      const groupSnapshot = await getDoc(doc(db, "groups", groupId));

      if (!groupSnapshot.exists()) return null;

      const group = groupSnapshot.data();
      const membersSnapshot = await getDocs(
        collection(db, "groups", groupId, "members")
      );

      return {
        id: groupId,
        name: group.name,
        members: membersSnapshot.size,
        colors: group.colors ?? DEFAULT_COLORS,
        inviteCode: group.inviteCode,
      } satisfies AppGroup;
    })
  );

  return groups.filter((group): group is AppGroup => group !== null);
}
