
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Settings,
  Users,
  CalendarDays,
  Lightbulb,
  Clock,
  MapPin,
  Copy,
  Check,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

import {
  getGroupSettings,
  getGroupMembers,
  saveGroupSettings,
} from "../services/groupService";

interface GroupDetailsProps {
  groupId: string;
  groupName: string;
  memberCount: number;
  inviteCode: string;
  userId: string;
  onBack: () => void;
  onGroupUpdated: (newName: string) => void;
}

function GroupDetails({
  groupId,
  groupName,
  memberCount,
  inviteCode,
  userId,
  onBack,
  onGroupUpdated,
}: GroupDetailsProps) {
  const [showSettings, setShowSettings] = useState(false);
  const [copied, setCopied] = useState(false);

  const [name, setName] = useState(groupName);
  const [location, setLocation] = useState("Austin, TX");
  const [radius, setRadius] = useState("8 miles");
  const [minimumVotes, setMinimumVotes] = useState("3 people");

  const [membersExpanded, setMembersExpanded] = useState(false);
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [settingsError, setSettingsError] = useState("");
  const [settingsMessage, setSettingsMessage] = useState("");

  // Load saved settings and check whether the current user is the owner.
  useEffect(() => {
    if (!showSettings) return;

    let active = true;

    async function loadSettings() {
      setSettingsLoading(true);
      setSettingsError("");
      setSettingsMessage("");

      try {
        const [settings, members] = await Promise.all([
          getGroupSettings(groupId),
          getGroupMembers(groupId),
        ]);

        if (!active) return;

        setName(settings.name);
        setLocation(settings.location);
        setRadius(settings.radius);
        setMinimumVotes(settings.minimumVotes);

        const currentMember = members.find(
          (member) => member.userId === userId
        );

        setIsOwner(currentMember?.role === "owner");
      } catch (error) {
        if (active) {
          setSettingsError(
            error instanceof Error
              ? error.message
              : "Couldn't load group settings."
          );
        }
      } finally {
        if (active) {
          setSettingsLoading(false);
        }
      }
    }

    loadSettings();

    return () => {
      active = false;
    };
  }, [showSettings, groupId, userId]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSaveSettings = async () => {
    if (!isOwner) return;

    setSaving(true);
    setSettingsError("");
    setSettingsMessage("");

    try {
      await saveGroupSettings(groupId, inviteCode, {
        name,
        location,
        radius,
        minimumVotes,
      });

      onGroupUpdated(name.trim());
      setSettingsMessage("Your group settings have been saved!");
    } catch (error) {
      setSettingsError(
        error instanceof Error
          ? error.message
          : "Couldn't save your group settings."
      );
    } finally {
      setSaving(false);
    }
  };

  if (showSettings) {
    return (
      <div className="group-details-page">
        <button
          className="group-back-button"
          onClick={() => setShowSettings(false)}
        >
          <ArrowLeft size={16} />
          <span>{groupName}</span>
        </button>

        <div className="group-settings-page">
          <div className="group-settings-title">
            <p className="group-eyebrow">GROUP SETTINGS</p>
            <h1>group settings</h1>
            <p>Customize how your group plans hangouts.</p>
          </div>

          {settingsLoading ? (
            <p>loading group settings...</p>
          ) : (
            <>
              <section className="group-settings-section">
                <h2>group name</h2>
                <p>Give your group a name everyone will recognize.</p>

                <label htmlFor="group-name">Name</label>
                <input
                  id="group-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={!isOwner}
                />
              </section>

              <section className="group-settings-section">
                <h2>planning area</h2>
                <p>Where should we look for hangout ideas?</p>

                <label htmlFor="group-location">Group location</label>
                <div className="group-settings-input-row">
                  <input
                    id="group-location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    disabled={!isOwner}
                  />
                  <MapPin size={17} />
                </div>

                <label htmlFor="group-radius">Search radius</label>
                <select
                  id="group-radius"
                  value={radius}
                  onChange={(e) => setRadius(e.target.value)}
                  disabled={!isOwner}
                >
                  <option>3 miles</option>
                  <option>5 miles</option>
                  <option>8 miles</option>
                  <option>10 miles</option>
                  <option>15 miles</option>
                  <option>20 miles</option>
                  <option>25 miles</option>
                </select>

                <p className="group-settings-hint">
                  Include places within this distance of your group location.
                </p>
              </section>

              <section className="group-settings-section">
                <h2>minimum yes votes</h2>
                <p>How many people need to agree to confirm a plan?</p>

                <select
                  value={minimumVotes}
                  onChange={(e) => setMinimumVotes(e.target.value)}
                  disabled={!isOwner}
                >
                  <option>1 person</option>
                  <option>2 people</option>
                  <option>3 people</option>
                  <option>4 people</option>
                  <option>5 people</option>
                  <option>Everyone</option>
                </select>

                <p className="group-settings-hint">
                  A proposal is approved once enough members vote yes.
                </p>
              </section>

              <section className="group-settings-section">
                <h2>members and more</h2>

                <button
                  className="group-settings-expand"
                  onClick={() => setMembersExpanded(!membersExpanded)}
                >
                  <span>Members ({memberCount})</span>
                  <ChevronDown
                    size={17}
                    className={membersExpanded ? "rotated" : ""}
                  />
                </button>

                {membersExpanded && (
                  <div className="group-settings-expanded">
                    <p>This group has {memberCount} members.</p>
                    <p>Member profiles and management will appear here.</p>
                  </div>
                )}

                <label>Invite code</label>
                <div className="invite-code-box">
                  <span>{inviteCode}</span>
                  <button
                    onClick={handleCopy}
                    className="copy-button"
                  >
                    {copied ? (
                      <>
                        <Check size={16} /> copied
                      </>
                    ) : (
                      <>
                        <Copy size={16} /> copy
                      </>
                    )}
                  </button>
                </div>
              </section>

              {settingsError && (
                <p className="group-settings-note" role="alert">
                  {settingsError}
                </p>
              )}

              {settingsMessage && (
                <p className="group-settings-note" role="status">
                  {settingsMessage}
                </p>
              )}

              {!isOwner && (
                <p className="group-settings-note">
                  Only the group owner can edit these settings.
                </p>
              )}

              {isOwner && (
                <button
                  className="group-settings-save"
                  onClick={handleSaveSettings}
                  disabled={saving}
                >
                  {saving ? "saving..." : "save settings"}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="group-details-page">
      <button className="group-back-button" onClick={onBack}>
        <ArrowLeft size={16} />
        <span>my groups</span>
      </button>

      <header className="group-details-header">
        <div>
          <p className="group-eyebrow">YOUR GROUP</p>
          <h1>{groupName}</h1>
          <div className="group-member-count">
            <Users size={15} />
            <span>{memberCount} members</span>
          </div>
        </div>

        <button
          className="group-settings-button"
          aria-label="Group settings"
          onClick={() => setShowSettings(true)}
        >
          <Settings size={19} />
        </button>
      </header>

      <section className="group-detail-section">
        <div className="group-detail-heading">
          <div>
            <h2>upcoming hangouts</h2>
          </div>
          <CalendarDays size={19} />
        </div>

        <div className="group-empty-card group-sage-card">
          <CalendarDays size={24} />
          <h3>nothing planned yet</h3>
          <p>
            Once your group confirms a hangout, it'll show up here.
          </p>
        </div>
      </section>

      <section className="group-detail-section">
        <div className="group-detail-heading">
          <div>
            <h2>proposed ideas</h2>
          </div>
          <Clock size={19} />
        </div>

        <div className="group-empty-card group-white-card compact">
          <p>No proposed ideas yet.</p>
        </div>
      </section>

      <section className="group-detail-section">
        <div className="group-detail-heading">
          <div>
            <h2>suggested for this week</h2>
            <p>Ideas based on your group's interests and availability.</p>
          </div>
          <Lightbulb size={19} />
        </div>

        <div className="group-suggestion-list">
          <div className="group-suggestion-card">
            <div>
              <h3>board game cafe</h3>
              <p>Try a new game and grab a coffee.</p>
            </div>
            <ChevronRight size={17} />
          </div>

          <div className="group-suggestion-card">
            <div>
              <h3>art night</h3>
              <p>Get creative with a fun group activity.</p>
            </div>
            <ChevronRight size={17} />
          </div>

          <div className="group-suggestion-card">
            <div>
              <h3>coffee shop hopping</h3>
              <p>Explore somewhere new together.</p>
            </div>
            <ChevronRight size={17} />
          </div>
        </div>
      </section>
    </div>
  );
}

export default GroupDetails;