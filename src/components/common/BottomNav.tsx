import { House, Lightbulb, UserRound } from "lucide-react";

export type Page = "Home" | "Ideas" | "Profile";

interface BottomNavProps {
  activePage: Page;
  onNavigate: (page: Page) => void;
}

function BottomNav({ activePage, onNavigate }: BottomNavProps) {
  const items = [
    { name: "Home" as Page, icon: House },
    { name: "Ideas" as Page, icon: Lightbulb },
    { name: "Profile" as Page, icon: UserRound },
  ];

  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {items.map(({ name, icon: Icon }) => (
        <button
          key={name}
          type="button"
          aria-label={name}
          aria-current={activePage === name ? "page" : undefined}
          className={`bottom-nav-item ${
            activePage === name ? "active" : ""
          }`}
          onClick={() => onNavigate(name)}
        >
          <Icon size={23} strokeWidth={1.9} />
        </button>
      ))}
    </nav>
  );
}

export default BottomNav;