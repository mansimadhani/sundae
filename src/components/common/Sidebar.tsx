
import { House, Lightbulb, UserRound } from "lucide-react";
import type { Page } from "./BottomNav";

interface SidebarProps {
  activePage: Page;
  onNavigate: (page: Page) => void;
}

function Sidebar({ activePage, onNavigate }: SidebarProps) {
  const items = [
    { name: "Home" as Page, icon: House },
    { name: "Ideas" as Page, icon: Lightbulb },
    { name: "Profile" as Page, icon: UserRound },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="sidebar-wordmark">sundae</span>
    </div>

      <nav className="sidebar-nav">
        {items.map(({ name, icon: Icon }) => (
          <button
            key={name}
            className={`sidebar-nav-item ${
              activePage === name ? "active" : ""
            }`}
            onClick={() => onNavigate(name)}
          >
            <Icon size={21} strokeWidth={1.8} />
            <span>{name}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <span>made for making plans</span>
      </div>
    </aside>
  );
}

export default Sidebar;
