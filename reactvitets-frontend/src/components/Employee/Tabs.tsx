import type { Dispatch, SetStateAction } from "react";

type TabsProps = {
  activeTab: string;
  setActiveTab: Dispatch<SetStateAction<string>>;
};

export default function Tabs({
  activeTab,
  setActiveTab,
}: TabsProps) {
  return (
    <ul className="nav nav-tabs mb-3">
      <li className="nav-item">
        <button
          type="button"
          className={`nav-link ${activeTab === "pd" ? "active" : ""}`}
          onClick={() => setActiveTab("pd")}
        >
          Personal Data
        </button>
      </li>

      <li className="nav-item">
        <button
          type="button"
          className={`nav-link ${activeTab === "wd" ? "active" : ""}`}
          onClick={() => setActiveTab("wd")}
        >
          Work Details
        </button>
      </li>

    </ul>
  );
}
