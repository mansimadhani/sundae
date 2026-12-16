
import { useState } from "react";
import {
  ArrowLeft,
  Settings,
  Users,
  Plus,
  CalendarDays,
  Lightbulb,
  Clock,
  MapPin,
  X,
  Copy,
  Check,
  Link2,
} from "lucide-react";

interface GroupDetailsProps {
  groupName: string;
  memberCount: number;
  inviteCode: string;
  onBack: () => void;
}

function GroupDetails({
  groupName,
  memberCount,
  inviteCode,
  onBack,
}: GroupDetailsProps) {
  const [showInvite, setShowInvite] = useState(false);
  const [copied, setCopied] = useState<"code" | "link" | null>(null);

  const inviteLink = `${window.location.origin}/join/${inviteCode}`;

  const handleCopy = async (value: string, type: "code" | "link") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(type);
    } catch {
      setCopied(null);
    }
  };

  return (
    <div className="group-details-page">
      <button className="group-back-button" onClick={onBack}>
        <ArrowLeft size={18} />
        <span>my groups</span>
      </button>

      <header className="group-details-header">
        <div>
          <p className="group-eyebrow">YOUR GROUP</p>
          <h1>{groupName}</h1>
          <div className="group-member-count">
            <Users size={16} />
            <span>{memberCount} members</span>
          </div>
        </div>

        <button className="group-settings-button" aria-label="Group settings">
          <Settings size={20} />
        </button>
      </header>

      <section className="group-detail-section">
        <div className="group-detail-heading">
          <div>
            <h2>upcoming plans</h2>
            <p>What's coming up with your group</p>
          </div>
          <CalendarDays size={21} />
        </div>

        <div className="group-empty-card">
          <CalendarDays size={27} />
          <h3>nothing planned yet</h3>
          <p>Find a time to get together and make your first plan!</p>
          <button className="group-primary-button">
            <Plus size={17} />
            make a plan
          </button>
        </div>
      </section>

      <section className="group-detail-section">
        <div className="group-detail-heading">
          <div>
            <h2>proposed plans</h2>
            <p>Plans your group is deciding on</p>
          </div>
          <Clock size={21} />
        </div>

        <div className="group-empty-card compact">
          <p>No proposed plans yet.</p>
        </div>
      </section>

      <section className="group-detail-section">
        <div className="group-detail-heading">
          <div>
            <h2>group ideas</h2>
            <p>Activities and places to try together</p>
          </div>
          <Lightbulb size={21} />
        </div>

        <div className="group-empty-card compact">
          <p>Start collecting ideas for your next hangout!</p>
          <button className="group-text-button">
            explore ideas <MapPin size={15} />
          </button>
        </div>
      </section>

      <button
        className="group-invite-button"
        onClick={() => setShowInvite(true)}
      >
        <Users size={18} />
        invite friends
      </button>

      {showInvite && (
        <div
          className="modal-overlay"
          onClick={() => setShowInvite(false)}
        >
          <div
            className="group-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setShowInvite(false)}
            >
              <X size={20} />
            </button>

            <div className="modal-icon">
              <Users size={25} />
            </div>

            <h2>invite your friends</h2>
            <p className="modal-description">
              Share this code or link to invite friends to
              <strong> {groupName}</strong>.
            </p>

            <label>invite code</label>
            <div className="invite-code-box">
              <span>{inviteCode}</span>
              <button
                onClick={() => handleCopy(inviteCode, "code")}
                className="copy-button"
              >
                {copied === "code" ? (
                  <Check size={17} />
                ) : (
                  <Copy size={17} />
                )}
                {copied === "code" ? "copied" : "copy"}
              </button>
            </div>

            <label>invite link</label>
            <div className="invite-link-box">
              <span>{inviteLink}</span>
            </div>

            <button
              className="group-modal-submit"
              onClick={() => handleCopy(inviteLink, "link")}
            >
              {copied === "link" ? (
                <>
                  <Check size={17} /> link copied!
                </>
              ) : (
                <>
                  <Link2 size={17} /> copy invite link
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default GroupDetails;
