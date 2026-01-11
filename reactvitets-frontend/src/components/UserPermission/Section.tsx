import React from "react";
import { type PermissionGroup } from "../../utils/permission";
import PermissionDropdown from "./Dropdown";

interface PermissionSectionProps {
  title: string;
  groups: PermissionGroup[];
  permissions: string[];
  setPermissions: React.Dispatch<React.SetStateAction<string[]>>;
}

const PermissionSection: React.FC<PermissionSectionProps> = ({
  title,
  groups,
  permissions,
  setPermissions,
}) => (
  <div className="mt-2">
    <h5 className="mb-2 pb-2 border-bottom">{title}</h5>
    <div className="row g-3 mt-0">
      {groups.map((group) => (
        <div key={group.key} className="col-12 mt-0">
          <PermissionDropdown
            group={group}
            permissions={permissions}
            setPermissions={setPermissions}
          />
        </div>
      ))}
    </div>
  </div>
);

export default PermissionSection;
