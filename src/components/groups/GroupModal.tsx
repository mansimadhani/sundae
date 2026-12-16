
import { useState } from "react";
import {
  X,
  Users,
  Plus,
  Link2,
  ArrowLeft,
  Copy,
  Check,
} from "lucide-react";

interface GroupModalProps {
  onClose: () => void;
  onCreate: (group: {
    id: string;
    name: string;
    members: number;
    inviteCode: string;
  }) => void;
  onLookup: (code: string) => {
    success: boolean;
    message: string;
  };
  onJoin: (code: string) => {
    success: boolean;
    message: string;
  };
}

function GroupModal({
  onClose,
  onCreate,
  onLookup,
  onJoin,
}: GroupModalProps) {
  const [view, setView] = useState<
    "options" | "create" | "join" | "confirm" | "success" | "joined"
  >("options");

  const [groupName, setGroupName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [joinMessage, setJoinMessage] = useState("");
  const [joinError, setJoinError] = useState(false);

  // Generate a six-character invite code.
  const generateInviteCode = () => {
    const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    return Array.from(
      { length: 6 },
      () => characters[Math.floor(Math.random() * characters.length)]
    ).join("");
  };

  // Create the group and pass it to App.
  const handleCreate = () => {
    if (!groupName.trim()) return;

    const code = generateInviteCode();

    onCreate({
      id: Date.now().toString(),
      name: groupName.trim(),
      members: 1,
      inviteCode: code,
    });

    setInviteCode(code);
    setView("success");
  };

  // Look up the group before allowing the user to join.
  const handleLookup = () => {
    const result = onLookup(inviteCode);

    if (result.success) {
      setGroupName(result.message);
      setJoinMessage("");
      setJoinError(false);
      setView("confirm");
    } else {
      setJoinMessage(result.message);
      setJoinError(true);
    }
  };

  // Join only after the user confirms the group.
  const handleJoin = () => {
    const result = onJoin(inviteCode);

    setJoinMessage(result.message);
    setJoinError(!result.success);

    if (result.success) {
      setView("joined");
    } else {
      setView("join");
    }
  };

  // Copy the invite code.
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteCode);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const inviteLink = `${window.location.origin}/join/${inviteCode}`;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="group-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose}>
          <X size={20} />
        </button>

        {view !== "options" &&
          view !== "success" &&
          view !== "joined" && (
            <button
              className="modal-back"
              onClick={() => {
                setView(view === "confirm" ? "join" : "options");
                setJoinMessage("");
                setJoinError(false);
              }}
            >
              <ArrowLeft size={17} />
              Back
            </button>
          )}

        {view === "options" && (
          <>
            <div className="modal-icon">
              <Users size={25} />
            </div>

            <h2>bring your people together</h2>
            <p className="modal-description">
              Create a group or join one to start making plans.
            </p>

            <button
              className="group-modal-option"
              onClick={() => setView("create")}
            >
              <Plus size={20} />
              <div>
                <strong>create a group</strong>
                <span>Start planning with your friends</span>
              </div>
            </button>

            <button
              className="group-modal-option"
              onClick={() => setView("join")}
            >
              <Link2 size={20} />
              <div>
                <strong>join a group</strong>
                <span>Enter an invite code from a friend</span>
              </div>
            </button>
          </>
        )}

        {view === "create" && (
          <>
            <div className="modal-icon">
              <Plus size={25} />
            </div>

            <h2>create your group</h2>
            <p className="modal-description">
              Give your group a name. You can invite friends afterward.
            </p>

            <label htmlFor="group-name">group name</label>
            <input
              id="group-name"
              className="group-modal-input"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="e.g. weekend crew"
              autoFocus
            />

            <button
              className="group-modal-submit"
              onClick={handleCreate}
              disabled={!groupName.trim()}
            >
              create group
            </button>
          </>
        )}

        {view === "join" && (
          <>
            <div className="modal-icon">
              <Link2 size={25} />
            </div>

            <h2>join a group</h2>
            <p className="modal-description">
              Enter the invite code shared by your friend.
            </p>

            <label htmlFor="invite-code">invite code</label>
            <input
              id="invite-code"
              className="group-modal-input"
              value={inviteCode}
              onChange={(e) => {
                setInviteCode(e.target.value.toUpperCase());
                setJoinMessage("");
                setJoinError(false);
              }}
              placeholder="Enter code"
              autoFocus
            />

            {joinError && (
              <p className="modal-description" role="alert">
                {joinMessage}
              </p>
            )}

            <button
              className="group-modal-submit"
              onClick={handleLookup}
              disabled={!inviteCode.trim()}
            >
              find group
            </button>
          </>
        )}

        {view === "confirm" && (
          <>
            <div className="modal-icon">
              <Users size={25} />
            </div>

            <h2>is this your group?</h2>
            <p className="modal-description">
              We found a group with that invite code.
            </p>

            <div className="group-preview-card">
              <Users size={22} />
              <h3>{groupName}</h3>
              <p>You've been invited to join this group!</p>
            </div>

            <button
              className="group-modal-submit"
              onClick={handleJoin}
            >
              join {groupName}
            </button>

            <button
              className="group-text-button"
              onClick={() => {
                setView("join");
                setJoinMessage("");
              }}
            >
              that's not the right group
            </button>
          </>
        )}

        {view === "success" && (
          <>
            <div className="modal-icon">
              <Check size={25} />
            </div>

            <h2>your group is ready!</h2>
            <p className="modal-description">
              Share this invite code with your friends so they can join
              <strong> {groupName}</strong>.
            </p>

            <label>invite code</label>
            <div className="invite-code-box">
              <span>{inviteCode}</span>
              <button onClick={handleCopy} className="copy-button">
                {copied ? <Check size={17} /> : <Copy size={17} />}
                {copied ? "copied" : "copy"}
              </button>
            </div>

            <label>invite link</label>
            <div className="invite-link-box">
              <span>{inviteLink}</span>
            </div>

            <button
              className="group-modal-submit"
              onClick={onClose}
            >
              done
            </button>
          </>
        )}

        {view === "joined" && (
          <>
            <div className="modal-icon">
              <Check size={25} />
            </div>

            <h2>you're in!</h2>
            <p className="modal-description">{joinMessage}</p>

            <button
              className="group-modal-submit"
              onClick={onClose}
            >
              view group
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default GroupModal;
