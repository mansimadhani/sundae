
import { useState } from "react";
import {
  X,
  Users,
  ArrowLeft,
  Copy,
  Check,
  ChevronRight,
  Sparkles,
  Ticket,
} from "lucide-react";

import type { AppGroup } from "../../services/groupService";
import Logo from "../common/Logo";

interface GroupModalProps {
  onClose: () => void;
  onCreate: (name: string) => Promise<AppGroup>;
  onLookup: (code: string) => Promise<{ id: string; name: string }>;
  onJoin: (code: string) => Promise<AppGroup>;
}

function GroupModal({ onClose, onCreate, onLookup, onJoin }: GroupModalProps) {
  const [view, setView] = useState<
    "options" | "create" | "join" | "confirm" | "success" | "joined"
  >("options");

  const [groupName, setGroupName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [joinMessage, setJoinMessage] = useState("");
  const [joinError, setJoinError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!groupName.trim() || loading) return;

    setLoading(true);
    setJoinMessage("");
    setJoinError(false);

    try {
      const group = await onCreate(groupName.trim());

      setGroupName(group.name);
      setInviteCode(group.inviteCode);
      setCopied(false);
      setView("success");
    } catch (error) {
      setJoinMessage(
        error instanceof Error ? error.message : "Couldn't create your group."
      );
      setJoinError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleLookup = async () => {
    if (!inviteCode.trim() || loading) return;

    setLoading(true);
    setJoinMessage("");
    setJoinError(false);

    try {
      const group = await onLookup(inviteCode.trim());

      setGroupName(group.name);
      setView("confirm");
    } catch (error) {
      setJoinMessage(
        error instanceof Error ? error.message : "Couldn't find that group."
      );
      setJoinError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (loading) return;

    setLoading(true);

    try {
      const group = await onJoin(inviteCode.trim());

      setJoinMessage(`You've joined ${group.name}!`);
      setJoinError(false);
      setView("joined");
    } catch (error) {
      setJoinMessage(
        error instanceof Error ? error.message : "Couldn't join that group."
      );
      setJoinError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteCode);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const goBack = () => {
    setView(view === "confirm" ? "join" : "options");
    setJoinMessage("");
    setJoinError(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className={`group-modal group-modal-${view}`}
        onClick={(event) => event.stopPropagation()}
      >
        {view !== "success" && view !== "joined" && (
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={22} />
          </button>
        )}

        {view !== "options" && view !== "success" && view !== "joined" && (
          <button type="button" className="modal-back" onClick={goBack}>
            <ArrowLeft size={17} />
            <span>back</span>
          </button>
        )}

        {view === "options" && (
          <div className="group-modal-options-content">
            <div className="group-modal-logo">
              <Logo size="large" />
            </div>

            <h2>add a group</h2>

            <p className="modal-description">
              start something new, or join a group with a code.
            </p>

            <button
              type="button"
              className="group-modal-option"
              onClick={() => setView("create")}
            >
              <span className="group-option-icon create-icon">
                <Sparkles size={25} strokeWidth={1.8} />
              </span>

              <span className="group-option-copy">
                <strong className="option-title">create a group</strong>
                <span>start fresh and invite friends</span>
              </span>

              <ChevronRight className="group-option-arrow" size={25} />
            </button>

            <button
              type="button"
              className="group-modal-option"
              onClick={() => setView("join")}
            >
              <span className="group-option-icon join-icon">
                <Ticket size={25} strokeWidth={1.8} />
              </span>

              <span className="group-option-copy">
                <strong className="option-title">join a group</strong>
                <span>use a 6-character invite code</span>
              </span>

              <ChevronRight className="group-option-arrow" size={25} />
            </button>
          </div>
        )}

        {view === "create" && (
          <div className="group-modal-form-content">
            <div className="group-modal-step-icon star">
              <Sparkles size={25} />
            </div>

            <h2>create your group</h2>

            <p className="modal-description">
              give it a name! you can invite friends afterward.
            </p>

            <label htmlFor="group-name">group name</label>

            <input
              id="group-name"
              className="group-modal-input"
              value={groupName}
              onChange={(event) => setGroupName(event.target.value)}
              placeholder="e.g. weekend crew"
              autoFocus
            />

            {joinError && (
              <p className="group-modal-error" role="alert">
                {joinMessage}
              </p>
            )}

            <button
              type="button"
              className="group-modal-submit"
              onClick={handleCreate}
              disabled={!groupName.trim() || loading}
            >
              {loading ? "creating..." : "create group"}
            </button>
          </div>
        )}

        {view === "join" && (
          <div className="group-modal-form-content">
            <div className="group-modal-step-icon ticket">
              <Ticket size={25} />
            </div>

            <h2>join a group</h2>

            <p className="modal-description">
              enter the invite code shared by your friend.
            </p>

            <label htmlFor="invite-code">invite code</label>

            <input
              id="invite-code"
              className="group-modal-input group-code-input"
              value={inviteCode}
              onChange={(event) => {
                setInviteCode(event.target.value.toUpperCase());
                setJoinMessage("");
                setJoinError(false);
              }}
              placeholder="enter code"
              maxLength={6}
              autoFocus
            />

            {joinError && (
              <p className="group-modal-error" role="alert">
                {joinMessage}
              </p>
            )}

            <button
              type="button"
              className="group-modal-submit"
              onClick={handleLookup}
              disabled={!inviteCode.trim() || loading}
            >
              {loading ? "searching..." : "find group"}
            </button>
          </div>
        )}

        {view === "confirm" && (
          <div className="group-modal-form-content">
            <h2>is this your group?</h2>

            <p className="modal-description">
              we found a group with that invite code.
            </p>

            <div className="group-ticket group-preview-ticket">
              <svg
                className="group-ticket-outline"
                viewBox="0 0 600 200"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="
                    M 40 2
                    H 560
                    Q 598 2 598 40
                    V 82
                    A 18 18 0 0 0 598 118
                    V 160
                    Q 598 198 560 198
                    H 40
                    Q 2 198 2 160
                    V 118
                    A 18 18 0 0 0 2 82
                    V 40
                    Q 2 2 40 2
                    Z
                  "
                />
              </svg>

              <div className="group-preview-ticket-content">
                <Users size={34} strokeWidth={1.8} />
                <h3>{groupName}</h3>
                <p>you've been invited to join this group!</p>
              </div>
            </div>

            {joinError && (
              <p className="group-modal-error" role="alert">
                {joinMessage}
              </p>
            )}

            <button
              type="button"
              className="group-modal-submit"
              onClick={handleJoin}
              disabled={loading}
            >
              {loading ? "joining..." : `join ${groupName}`}
            </button>

            <button
              type="button"
              className="group-text-button"
              onClick={() => {
                setView("join");
                setJoinMessage("");
                setJoinError(false);
              }}
            >
              that's not the right group
            </button>
          </div>
        )}

        {view === "success" && (
          <div className="group-modal-success-content">
            <div className="group-success-confetti" aria-hidden="true">
              {Array.from({ length: 14 }).map((_, i) => (
                <span key={i} />
              ))}
            </div>

            <div className="group-success-logo">
              <Logo size="large" />
            </div>

            <h2>your group is ready!</h2>

            <p className="group-success-description">
              share this code so your friends can join{" "}
              <strong>{groupName}.</strong>
            </p>

            <div className="group-ticket">
              <svg
                className="group-ticket-outline"
                viewBox="0 0 600 200"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="
                    M 40 2
                    H 560
                    Q 598 2 598 40
                    V 82
                    A 18 18 0 0 0 598 118
                    V 160
                    Q 598 198 560 198
                    H 40
                    Q 2 198 2 160
                    V 118
                    A 18 18 0 0 0 2 82
                    V 40
                    Q 2 2 40 2
                    Z
                  "
                />
              </svg>

              <div className="group-ticket-main">
                <span className="group-ticket-label">invite code</span>
                <strong>{inviteCode}</strong>
              </div>

              <div className="group-ticket-divider" />

              <button
                type="button"
                className="group-ticket-copy"
                onClick={handleCopy}
                aria-label="Copy invite code"
              >
                {copied ? <Check size={26} /> : <Copy size={26} />}
                <span>{copied ? "copied!" : "copy"}</span>
              </button>
            </div>

            <p className="group-success-hint">
              your friends can enter this code when they choose "join a group"
              in Sundae.
            </p>

            <div className="group-success-actions">
              <button
                type="button"
                className="group-success-go"
                onClick={onClose}
              >
                go to group
              </button>
            </div>
          </div>
        )}

        {view === "joined" && (
          <div className="group-modal-form-content group-joined-content">
            <div className="group-success-logo">
              <Logo size="large" />
            </div>

            <h2>you're in!</h2>

            <p className="modal-description">{joinMessage}</p>

            <button
              type="button"
              className="group-modal-submit"
              onClick={onClose}
            >
              go to group
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default GroupModal;
