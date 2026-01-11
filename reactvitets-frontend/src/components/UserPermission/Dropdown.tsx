import React from "react";
import { type PermissionGroup } from "../../utils/permission";

interface PermissionDropdownProps {
  group: PermissionGroup;
  permissions: string[];
  setPermissions: React.Dispatch<React.SetStateAction<string[]>>;
}

const actions = ["Create", "Update", "View", "Delete"];

const PermissionDropdown: React.FC<PermissionDropdownProps> = ({
  group,
  permissions,
  setPermissions,
}) => {
  // Toggle single action
  const togglePermission = (action: string) => {
    const value = `${action.toLowerCase()}${group.key}`;
    setPermissions((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  };

  // Toggle all actions for this group
  const toggleSelectAll = () => {
    const allValues = actions.map((action) => `${action.toLowerCase()}${group.key}`);
    const allSelected = allValues.every((v) => permissions.includes(v));

    if (allSelected) {
      // Deselect all
      setPermissions((prev) => prev.filter((v) => !allValues.includes(v)));
    } else {
      // Select all
      setPermissions((prev) => [...new Set([...prev, ...allValues])]);
    }
  };

  // Determine if "Select All" should be checked
  const allSelected = actions.every((action) =>
    permissions.includes(`${action.toLowerCase()}${group.key}`)
  );

  return (
    <div className="row align-items-center mb-3">
      <div className="col-4 fw-bold form-label"><label htmlFor="">{group.name}</label></div>
      <div className="col-8">
        <div className="dropdown w-100">
          <button
            className="btn btn-outline-secondary dropdown-toggle w-100"
            type="button"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            Select Permissions
          </button>
          <ul className="dropdown-menu p-3" onClick={(e) => e.stopPropagation()} >
            {/* Select All */}
            <div className="form-check mb-2">
              <input
                className="form-check-input"
                type="checkbox"
                id={`${group.key}-select-all`}
                checked={allSelected}
                onChange={toggleSelectAll}
              />
              <label className="form-check-label fw-semibold" htmlFor={`${group.key}-select-all`}>
                Select All
              </label>
            </div>

            <hr className="my-2" />

            {/* Individual actions */}
            {actions.map((action) => {
              const value = `${action.toLowerCase()}${group.key}`;
              return (
                <div className="form-check" key={value}>
                  <input
                    className="form-check-input"
                    type="checkbox"
                    value={value}
                    id={value}
                    checked={permissions.includes(value)}
                    onChange={() => togglePermission(action)}
                  />
                  <label className="form-check-label" htmlFor={value}>
                    {action}
                  </label>
                </div>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PermissionDropdown;
