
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
    <nav className="bottom-nav">
      {items.map(({ name, icon: Icon }) => (
        <button
          key={name}
          className={`bottom-nav-item ${
            activePage === name ? "active" : ""
          }`}
          onClick={() => onNavigate(name)}
        >
          <Icon size={23} strokeWidth={1.8} />
        </button>
      ))}
    </nav>
  );
}

export default BottomNav;
