import { useEffect, useRef, useState, type PointerEvent } from "react";
import { signOut, updateProfile, type User } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { ChevronDown, MapPin } from "lucide-react";
import { auth, db } from "../firebase";
import Logo from "../components/common/Logo";
import SectionHeader from "../components/common/SectionHeader";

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

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const TOTAL_SLOTS = 48;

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

  return `${displayHour}${minutes === 30 ? ":30" : ""} ${period}`;
}

function getAvailabilityRanges(selectedSlots: number[]) {
  const ranges: { start: number; end: number; label: string }[] = [];

  const sorted = [...selectedSlots].sort((a, b) => a - b);

  if (sorted.length === 0) return ranges;

  let start = sorted[0];
  let previous = sorted[0];

  for (let i = 1; i <= sorted.length; i++) {
    const current = sorted[i];

    if (current !== previous + 1) {
      ranges.push({
        start,
        end: previous + 1,
        label: `${formatTime(start)} – ${formatTime(previous + 1)}`,
      });

      start = current;
    }

    previous = current;
  }

  return ranges;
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

  const [cityResults, setCityResults] = useState<City[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showCityResults, setShowCityResults] = useState(false);

  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const [isSelecting, setIsSelecting] = useState(false);
  const [selectionValue, setSelectionValue] = useState(true);

  const locationRef = useRef<HTMLDivElement>(null);

  const weekDates = getWeekDates(new Date());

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

  useEffect(() => {
    function stopSelecting() {
      setIsSelecting(false);
    }

    window.addEventListener("pointerup", stopSelecting);
    window.addEventListener("pointercancel", stopSelecting);

    return () => {
      window.removeEventListener("pointerup", stopSelecting);
      window.removeEventListener("pointercancel", stopSelecting);
    };
  }, []);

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

  function toggleAvailability(dayKey: string, slot: number) {
    setAvailability((previous) => {
      const currentSlots = previous[dayKey] || [];
      const isSelected = currentSlots.includes(slot);

      return {
        ...previous,
        [dayKey]: isSelected
          ? currentSlots.filter((item) => item !== slot)
          : [...currentSlots, slot].sort((a, b) => a - b),
      };
    });
  }

  function startSelecting(dayKey: string, slot: number) {
    const currentlySelected = (availability[dayKey] || []).includes(slot);

    setSelectionValue(!currentlySelected);
    setIsSelecting(true);

    setAvailability((previous) => {
      const currentSlots = previous[dayKey] || [];

      return {
        ...previous,
        [dayKey]: currentlySelected
          ? currentSlots.filter((item) => item !== slot)
          : [...currentSlots, slot].sort((a, b) => a - b),
      };
    });
  }

  function continueSelecting(dayKey: string, slot: number) {
    if (!isSelecting) return;

    setAvailability((previous) => {
      const currentSlots = previous[dayKey] || [];
      const alreadySelected = currentSlots.includes(slot);

      if (alreadySelected === selectionValue) {
        return previous;
      }

      return {
        ...previous,
        [dayKey]: selectionValue
          ? [...currentSlots, slot].sort((a, b) => a - b)
          : currentSlots.filter((item) => item !== slot),
      };
    });
  }

  function handleSlotPointerDown(
    event: PointerEvent<HTMLButtonElement>,
    dayKey: string,
    slot: number,
  ) {
    if (event.pointerType === "touch") {
      event.preventDefault();
      setIsSelecting(false);
      toggleAvailability(dayKey, slot);
      return;
    }

    event.preventDefault();
    startSelecting(dayKey, slot);
  }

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
      const displayName = [firstName.trim(), lastName.trim()]
        .filter(Boolean)
        .join(" ");

      await updateProfile(user, { displayName });

      await setDoc(
        doc(db, "users", user.uid),
        {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          displayName,
          email: user.email || "",
          location: location.trim(),
          locationCoordinates,
          availability,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );

      await setDoc(doc(db, "publicProfiles", user.uid), {
        displayName,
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

  return (
    <div className="profile-page">
      <header className="profile-header">
        <Logo size="large" />
        <h1 className="page-title">my profile</h1>
      </header>

      <SectionHeader title="basic details" />

      <div className="profile-details-grid">
        <section className="profile-card">
          <div className="profile-card-heading">
            <h2>name</h2>

            <button
              className="profile-edit-button"
              onClick={() => setEditingName((current) => !current)}
            >
              {editingName ? "Done" : "Edit"}
            </button>
          </div>

          {editingName ? (
            <div className="profile-name-inputs">
              <div className="profile-input-group">
                <input
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  placeholder="First name"
                />
              </div>

              <div className="profile-input-group">
                <input
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  placeholder="Last name"
                />
              </div>
            </div>
          ) : (
            <div className="profile-name-fields">
              <span>{firstName || "Add your first name"}</span>
              <span>{lastName}</span>
            </div>
          )}
        </section>

        <section className="profile-card">
          <div className="profile-card-heading">
            <h2>location</h2>

            <button
              className="profile-edit-button"
              onClick={() => {
                setEditingLocation((current) => !current);
                setShowCityResults(false);
              }}
            >
              {editingLocation ? "Done" : "Edit"}
            </button>
          </div>

          {editingLocation ? (
            <div className="profile-location-search" ref={locationRef}>
              <div className="profile-location-input-wrapper">
                <MapPin size={16} />
                <input
                  value={location}
                  onChange={(event) => handleLocationChange(event.target.value)}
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
            <div className="profile-location-display">
              <MapPin size={16} />
              <span>{location || "Add your location"}</span>
            </div>
          )}
        </section>
      </div>

      <section className="profile-account-card">
        <div>
          <h2>account</h2>
          <p>{user.email}</p>
        </div>

        <button className="profile-logout-button" onClick={handleLogout}>
          Log out
        </button>
      </section>

      <section className="availability-section">
        <button
          className="availability-section-toggle"
          onClick={() => setAvailabilityExpanded((current) => !current)}
          aria-expanded={availabilityExpanded}
        >
          <div>
            <SectionHeader title="my availability" />
            <p>When are you free this week?</p>
          </div>

          <ChevronDown
            size={21}
            className={availabilityExpanded ? "expanded" : ""}
          />
        </button>

        {availabilityExpanded && (
          <div className="availability-content">
            <div className="availability-week-navigation">
              <h3>{formatDateRange(weekDates)}</h3>
              <p>Times are shown in your local time.</p>
            </div>

            <div className="availability-calendar-scroll">
              <div className="availability-calendar">
                <div className="availability-day-header">
                  <div className="availability-corner" />

                  {DAYS.map((day, index) => (
                    <div className="availability-day-heading" key={day}>
                      <span>{day.slice(0, 3)}</span>
                      <strong>{weekDates[index].getDate()}</strong>
                    </div>
                  ))}
                </div>

                <div className="availability-grid">
                  <div className="availability-time-column">
                    {Array.from({ length: TOTAL_SLOTS }, (_, slot) => (
                      <div className="availability-time" key={slot}>
                        {slot % 4 === 0 ? formatTime(slot) : ""}
                      </div>
                    ))}

                    <div className="availability-time availability-end-time">
                      12 AM
                    </div>
                  </div>

                  {weekDates.map((date) => {
                    const dayKey = getDayKey(date);
                    const selectedSlots = availability[dayKey] || [];

                    return (
                      <div className="availability-day-column" key={dayKey}>
                        {Array.from({ length: TOTAL_SLOTS }, (_, slot) => {
                          const selected = selectedSlots.includes(slot);

                          return (
                            <button
                              type="button"
                              key={slot}
                              className={`availability-slot ${
                                selected ? "selected" : ""
                              }`}
                              aria-label={`${DAYS[date.getDay() === 0 ? 6 : date.getDay() - 1]} ${formatTime(slot)}`}
                              aria-pressed={selected}
                              onPointerDown={(event) =>
                                handleSlotPointerDown(event, dayKey, slot)
                              }
                              onPointerEnter={() =>
                                continueSelecting(dayKey, slot)
                              }
                              onPointerUp={() => setIsSelecting(false)}
                              onPointerCancel={() => setIsSelecting(false)}
                            />
                          );
                        })}

                        {getAvailabilityRanges(selectedSlots).map((range) => (
                          <div
                            key={range.start}
                            className="availability-range-label"
                            style={{
                              top: `${(range.start / TOTAL_SLOTS) * 100}%`,
                              height: `${
                                ((range.end - range.start) / TOTAL_SLOTS) * 100
                              }%`,
                            }}
                          >
                            {range.label}
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="availability-legend">
              <span className="availability-legend-swatch" />
              <span>Available</span>
              <span className="availability-legend-empty" />
              <span>Unavailable</span>
            </div>
          </div>
        )}
      </section>

      <div className="profile-save-area">
        {message && <p className="profile-save-message">{message}</p>}

        <button
          className="profile-save-button"
          onClick={saveProfile}
          disabled={isSaving}
        >
          {isSaving ? "Saving..." : "save profile"}
        </button>
      </div>
    </div>
  );
}

export default Profile;
