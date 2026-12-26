
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
} from "react";

import { signOut, updateProfile, type User } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";

import { ChevronDown, MapPin, Pencil, LogOut } from "lucide-react";

import { auth, db } from "../firebase";
import "../styles/profile.css";
import Logo from "../components/common/Logo";

interface ProfileProps {
  user: User;
}

interface City {
  id: number;
  name: string;
  admin1?: string;
  country: string;
  country_code: string;
  latitude: number;
  longitude: number;
}

type Availability = Record<string, number[]>;

interface TimeRange {
  start: number;
  end: number;
}

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

// Existing availability is stored using midnight-based slot numbers.
// Keep that format so previously saved selections remain correct.
const START_SLOT = 12; // 6 AM
const END_SLOT = 48; // 12 AM midnight
const TOTAL_SLOTS = END_SLOT - START_SLOT;
const SLOT_HEIGHT = 14;

// ==========================================
// DATE HELPERS
// ==========================================

function getWeekDates(date: Date) {
  const monday = new Date(date);
  const day = monday.getDay();
  const difference = day === 0 ? -6 : 1 - day;

  monday.setDate(monday.getDate() + difference);
  monday.setHours(0, 0, 0, 0);

  return DAYS.map((_, index) => {
    const current = new Date(monday);
    current.setDate(monday.getDate() + index);
    return current;
  });
}

function formatDateRange(dates: Date[]) {
  const options: Intl.DateTimeFormatOptions = {
    month: "short",
    day: "numeric",
  };

  return `${dates[0].toLocaleDateString("en-US", options)} – ${dates[6].toLocaleDateString("en-US", options)}`;
}

function formatTime(slot: number) {
  const totalMinutes = slot * 30;
  const hours = Math.floor(totalMinutes / 60) % 24;
  const minutes = totalMinutes % 60;

  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 || 12;

  return minutes === 0
    ? `${displayHour} ${period}`
    : `${displayHour}:${String(minutes).padStart(2, "0")} ${period}`;
}

function getDayKey(date: Date) {
  return String(date.getDay());
}

function getCityLabel(city: City) {
  const parts = [city.name];

  if (city.admin1 && city.admin1 !== city.name) {
    parts.push(city.admin1);
  }

  parts.push(city.country);

  return parts.join(", ");
}

// Convert consecutive half-hour slots into continuous ranges.
function getTimeRanges(slots: number[]): TimeRange[] {
  if (slots.length === 0) return [];

  const sorted = [...new Set(slots)].sort((a, b) => a - b);
  const ranges: TimeRange[] = [];

  let start = sorted[0];
  let previous = sorted[0];

  for (let i = 1; i < sorted.length; i++) {
    const current = sorted[i];

    if (current !== previous + 1) {
      ranges.push({
        start,
        end: previous + 1,
      });

      start = current;
    }

    previous = current;
  }

  ranges.push({
    start,
    end: previous + 1,
  });

  return ranges;
}

// ==========================================
// PROFILE COMPONENT
// ==========================================

function Profile({ user }: ProfileProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  const [location, setLocation] = useState("");

  const [locationCoordinates, setLocationCoordinates] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  const [editingName, setEditingName] = useState(false);
  const [editingLocation, setEditingLocation] = useState(false);

  const [availability, setAvailability] = useState<Availability>({});
  const [availabilityExpanded, setAvailabilityExpanded] = useState(false);

  const weekDates = useMemo(() => getWeekDates(new Date()), []);

  const [cityResults, setCityResults] = useState<City[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showCityResults, setShowCityResults] = useState(false);

  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const selectingRef = useRef(false);
  const selectionValueRef = useRef(true);
  const locationRef = useRef<HTMLDivElement>(null);

  const displayName = [firstName, lastName].filter(Boolean).join(" ");

  const hasAvailability = Object.values(availability).some(
    (slots) => slots.length > 0,
  );

  const profileInitial = firstName
    ? firstName.charAt(0).toUpperCase()
    : user.displayName?.charAt(0).toUpperCase() || "M";

  // ==========================================
  // LOAD PROFILE
  // ==========================================

  useEffect(() => {
    async function loadProfile() {
      try {
        const profileRef = doc(db, "users", user.uid);
        const profileSnap = await getDoc(profileRef);

        if (profileSnap.exists()) {
          const data = profileSnap.data();

          setFirstName(data.firstName || "");
          setLastName(data.lastName || "");
          setLocation(data.location || "");
          setLocationCoordinates(data.locationCoordinates || null);
          setAvailability(data.availability || {});
        } else {
          const nameParts = (user.displayName || "").split(" ");

          setFirstName(nameParts[0] || "");
          setLastName(nameParts.slice(1).join(" "));
        }
      } catch (error) {
        console.error("Error loading profile:", error);

        const nameParts = (user.displayName || "").split(" ");

        setFirstName(nameParts[0] || "");
        setLastName(nameParts.slice(1).join(" "));
      }
    }

    loadProfile();
  }, [user]);

  // ==========================================
  // CLOSE LOCATION RESULTS
  // ==========================================

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        locationRef.current &&
        !locationRef.current.contains(event.target as Node)
      ) {
        setShowCityResults(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // ==========================================
  // STOP DRAG SELECTION
  // ==========================================

  useEffect(() => {
    function stopSelecting() {
      selectingRef.current = false;
    }

    window.addEventListener("pointerup", stopSelecting);
    window.addEventListener("pointercancel", stopSelecting);

    return () => {
      window.removeEventListener("pointerup", stopSelecting);
      window.removeEventListener("pointercancel", stopSelecting);
    };
  }, []);

  // ==========================================
  // CITY SEARCH
  // ==========================================

  useEffect(() => {
    if (!editingLocation || location.trim().length < 2) {
      setCityResults([]);
      setShowCityResults(false);
      return;
    }

    const controller = new AbortController();

    const timeout = window.setTimeout(async () => {
      setIsSearching(true);

      try {
        const response = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
            location,
          )}&count=6&language=en&format=json`,
          { signal: controller.signal },
        );

        const data = await response.json();

        setCityResults(data.results || []);
        setShowCityResults(true);
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          console.error("City search failed:", error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, 350);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [location, editingLocation]);

  function selectCity(city: City) {
    setLocation(getCityLabel(city));

    setLocationCoordinates({
      latitude: city.latitude,
      longitude: city.longitude,
    });

    setShowCityResults(false);
    setCityResults([]);
  }

  function handleLocationChange(value: string) {
    setLocation(value);
    setLocationCoordinates(null);
    setShowCityResults(true);
  }

  // ==========================================
  // AVAILABILITY SELECTION
  // ==========================================

  function updateSlot(dayKey: string, slot: number, selected: boolean) {
    setAvailability((previous) => {
      const currentSlots = previous[dayKey] || [];
      const alreadySelected = currentSlots.includes(slot);

      if (alreadySelected === selected) return previous;

      return {
        ...previous,
        [dayKey]: selected
          ? [...currentSlots, slot].sort((a, b) => a - b)
          : currentSlots.filter((item) => item !== slot),
      };
    });
  }

  function startSelecting(dayKey: string, slot: number) {
    const currentlySelected = (availability[dayKey] || []).includes(slot);
    const newValue = !currentlySelected;

    selectionValueRef.current = newValue;
    selectingRef.current = true;

    updateSlot(dayKey, slot, newValue);
  }

  function continueSelecting(dayKey: string, slot: number) {
    if (!selectingRef.current) return;

    updateSlot(dayKey, slot, selectionValueRef.current);
  }

  function handleSlotPointerDown(
    event: PointerEvent<HTMLButtonElement>,
    dayKey: string,
    slot: number,
  ) {
    event.preventDefault();
    startSelecting(dayKey, slot);
  }

  // ==========================================
  // SAVE PROFILE
  // ==========================================

  async function saveProfile() {
    if (!firstName.trim()) {
      setMessage("Please enter your first name.");
      return;
    }

    if (editingLocation && location.trim() && !locationCoordinates) {
      setMessage("Please select a city from the location suggestions.");
      return;
    }

    setIsSaving(true);
    setMessage("");

    try {
      const updatedDisplayName = [firstName.trim(), lastName.trim()]
        .filter(Boolean)
        .join(" ");

      await updateProfile(user, {
        displayName: updatedDisplayName,
      });

      await setDoc(
        doc(db, "users", user.uid),
        {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          displayName: updatedDisplayName,
          email: user.email || "",
          location: location.trim(),
          locationCoordinates,
          availability,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );

      await setDoc(doc(db, "publicProfiles", user.uid), {
        displayName: updatedDisplayName,
        photoURL: user.photoURL || "",
      });

      setEditingName(false);
      setEditingLocation(false);
      setMessage("Profile saved!");
    } catch (error) {
      console.error("Error saving profile:", error);
      setMessage("Couldn't save your profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleLogout() {
    await signOut(auth);
  }

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="profile-page">
        <div className="profile-logo">
  <Logo size="large" />
</div>
      <header className="profile-hero">
        <div className="profile-avatar">
          {user.photoURL ? (
            <img src={user.photoURL} alt="Profile" />
          ) : (
            <span>{profileInitial}</span>
          )}
        </div>

        <span className="profile-status">
          {hasAvailability ? "free this week!" : "set your availability"}
        </span>

        <h1>{displayName || "your name"}</h1>
      </header>

      {/* BASIC DETAILS */}

      <section className="profile-details-section">
        <div className="profile-details-list">
          <div className="profile-detail-row">
            <span className="profile-detail-label">name</span>

            {editingName ? (
              <div className="profile-name-inputs">
                <input
                  className="profile-detail-input"
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  placeholder="First name"
                />

                <input
                  className="profile-detail-input"
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  placeholder="Last name"
                />
              </div>
            ) : (
              <strong>{displayName || "Add your name"}</strong>
            )}

            <button
              type="button"
              className="profile-row-action"
              onClick={() => setEditingName((current) => !current)}
              aria-label={editingName ? "Finish editing name" : "Edit name"}
            >
              {editingName ? (
                <span className="profile-done-text">Done</span>
              ) : (
                <Pencil size={20} />
              )}
            </button>
          </div>

          <div className="profile-detail-row">
            <span className="profile-detail-label">location</span>

            {editingLocation ? (
              <div className="profile-location-search" ref={locationRef}>
                <div className="profile-location-input-wrapper">
                  <MapPin size={17} />

                  <input
                    value={location}
                    onChange={(event) =>
                      handleLocationChange(event.target.value)
                    }
                    placeholder="Search for your city..."
                  />
                </div>

                {isSearching && (
                  <p className="profile-search-status">Searching...</p>
                )}

                {showCityResults && cityResults.length > 0 && (
                  <div className="profile-location-results">
                    {cityResults.map((city) => (
                      <button
                        key={city.id}
                        type="button"
                        className="profile-location-result"
                        onClick={() => selectCity(city)}
                      >
                        <MapPin size={15} />
                        <span>{getCityLabel(city)}</span>
                      </button>
                    ))}
                  </div>
                )}

                {showCityResults &&
                  !isSearching &&
                  location.trim().length >= 2 &&
                  cityResults.length === 0 && (
                    <p className="profile-search-status">
                      No cities found. Try another search.
                    </p>
                  )}
              </div>
            ) : (
              <strong className="profile-location-value">
                {location || "Add your location"}
              </strong>
            )}

            <button
              type="button"
              className="profile-row-action"
              onClick={() => {
                setEditingLocation((current) => !current);
                setShowCityResults(false);
              }}
              aria-label={
                editingLocation ? "Finish editing location" : "Edit location"
              }
            >
              {editingLocation ? (
                <span className="profile-done-text">Done</span>
              ) : (
                <Pencil size={20} />
              )}
            </button>
          </div>

          <div className="profile-detail-row">
            <span className="profile-detail-label">account</span>

            <strong className="profile-email">{user.email}</strong>

            <button
              type="button"
              className="profile-row-action"
              onClick={handleLogout}
              aria-label="Log out"
            >
              <LogOut size={21} />
            </button>
          </div>
        </div>
      </section>

      {/* AVAILABILITY */}

      <section className="availability-section">
        <button
          type="button"
          className="availability-section-toggle"
          onClick={() =>
            setAvailabilityExpanded((current) => !current)
          }
          aria-expanded={availabilityExpanded}
        >
          <div>
            <h2>when are you free this week?</h2>
          </div>

          <ChevronDown
            size={22}
            className={
              availabilityExpanded
                ? "availability-chevron expanded"
                : "availability-chevron"
            }
          />
        </button>

        {availabilityExpanded && (
          <div className="availability-content">
            <div className="availability-week-navigation">
              <h3>{formatDateRange(weekDates)}</h3>
            </div>

            <p className="availability-timezone">
              Times are shown in your local time.
            </p>

            <div className="availability-calendar-scroll">
              <div className="availability-calendar">
                {/* DAY HEADERS */}

                <div className="availability-day-header">
                  <div className="availability-corner" />

                  {DAYS.map((day, index) => (
                    <div className="availability-day-heading" key={day}>
                      <span>{day.slice(0, 1)}</span>
                      <strong>{weekDates[index].getDate()}</strong>
                    </div>
                  ))}
                </div>

                {/* TIME GRID */}

                <div className="availability-grid">
                  <div className="availability-time-column">
                    {Array.from({ length: TOTAL_SLOTS }, (_, index) => {
                      const slot = START_SLOT + index;

                      return (
                        <div className="availability-time" key={slot}>
                          {index % 4 === 0
                            ? formatTime(slot)
                                .replace(" AM", "a")
                                .replace(" PM", "p")
                            : ""}
                        </div>
                      );
                    })}

                    <div className="availability-end-time">12a</div>
                  </div>

                  {/* DAY COLUMNS */}

                  {weekDates.map((date, dayIndex) => {
                    const dayKey = getDayKey(date);
                    const selectedSlots = availability[dayKey] || [];

                    return (
                      <div className="availability-day-column" key={dayKey}>
                        {Array.from({ length: TOTAL_SLOTS }, (_, index) => {
                          const slot = START_SLOT + index;
                          const selected = selectedSlots.includes(slot);

                          const previousSelected =
                            selectedSlots.includes(slot - 1);
                          const nextSelected =
                            selectedSlots.includes(slot + 1);

                          const classes = [
                            "availability-slot",
                            selected ? "selected" : "",
                            selected && !previousSelected
                              ? "selected-start"
                              : "",
                            selected && !nextSelected
                              ? "selected-end"
                              : "",
                          ]
                            .filter(Boolean)
                            .join(" ");

                          return (
                            <button
                              type="button"
                              key={slot}
                              className={classes}
                              aria-label={`${DAYS[dayIndex]} ${formatTime(slot)}`}
                              aria-pressed={selected}
                              onPointerDown={(event) =>
                                handleSlotPointerDown(event, dayKey, slot)
                              }
                              onPointerEnter={() =>
                                continueSelecting(dayKey, slot)
                              }
                            />
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* LEGEND */}

            <div className="availability-legend">
              <div className="availability-legend-item">
                <span className="availability-legend-swatch" />
                <span>free</span>
              </div>

              <div className="availability-legend-item">
                <span className="availability-legend-swatch unselected" />
                <span>not selected</span>
              </div>

              <span className="availability-hint">tap or drag to change</span>
            </div>

            {/* AVAILABILITY SUMMARY */}

            <div className="availability-summary">
              <h3>your availability this week</h3>

              {!hasAvailability ? (
                <p className="availability-empty">
                  No availability selected yet. Tap or drag across the calendar
                  to add your free time!
                </p>
              ) : (
                <div className="availability-summary-list">
                  {weekDates.map((date, dayIndex) => {
                    const dayKey = getDayKey(date);
                    const ranges = getTimeRanges(
                      availability[dayKey] || [],
                    );

                    if (ranges.length === 0) return null;

                    return (
                      <div
                        className="availability-summary-day"
                        key={dayKey}
                      >
                        <strong>{DAYS[dayIndex]}</strong>

                        <div className="availability-summary-ranges">
                          {ranges.map((range) => (
                            <span
                              className="availability-summary-chip"
                              key={range.start}
                            >
                              {formatTime(range.start)} –{" "}
                              {formatTime(range.end)}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* SAVE PROFILE */}

      <div className="profile-save-area">
        {message && <p className="profile-message">{message}</p>}

        <button
          type="button"
          className="profile-save-button"
          onClick={saveProfile}
          disabled={isSaving}
        >
          {isSaving ? "saving..." : "save profile"}
        </button>
      </div>
    </div>
  );
}

export default Profile;
