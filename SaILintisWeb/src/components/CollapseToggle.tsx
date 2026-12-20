import { ChevronDown, ChevronUp } from "react-feather";

interface CollapseToggleProps {
  section: string;
  collapsed: Record<string, boolean>;
  toggle: (section: string) => void;
}

const CollapseToggle = ({ section, collapsed, toggle }: CollapseToggleProps) => (
    <button
        onClick={() => toggle(section)}
        className="ml-auto p-1 text-gray-400 hover:text-gray-600 transition-colors"
    >
        {collapsed[section] ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
    </button>
);

export default CollapseToggle;