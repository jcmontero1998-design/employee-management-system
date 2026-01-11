import "react-datepicker/dist/react-datepicker.css";
import api from "../../api";
import { useFormContext, useWatch } from "react-hook-form";
import { useEffect, useState, useMemo, useRef } from "react";
import type { Employee } from "../../types/employee";
import type { Option } from "../FormSelect";
import FormSelect from "../FormSelect";
import type { Department } from "../../types/department";
import type { Position } from "../../types/position";

type PositionOption = Option<number> & {
  department_id: number;
};

export default function WorkDetails() {
  const { control, getValues } = useFormContext<Employee>();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const departmentId =
    useWatch({
      control,
      name: "department_id",
    }) ?? getValues("department_id");
  const [loadingDepartments, setLoadingDepartments] = useState(true);
  const [loadingPositions, setLoadingPositions] = useState(true);
  const fetchOnceDept = useRef(false);
  const fetchOncePos = useRef(false);

  useEffect(() => {
    if (fetchOnceDept.current) return; // prevent double fetch
    fetchOnceDept.current = true;
    const fetchDepartments = async () => {
      try {
        const res = await api.get("/department");

        // Ensure we always store an array
        const data: Department[] = Array.isArray(res.data.data)
          ? res.data.data
          : [];
        setDepartments(data);
      } catch (err) {
        if (import.meta.env.DEV) console.error("Failed to load departments:", err);
        setDepartments([]);
      } finally {
        setLoadingDepartments(false);
      }
    };

    fetchDepartments();
  }, []);

  const departmentOptions: Option<number>[] = departments.map((dep) => ({
    label: dep.name,
    value: Number(dep.id),
  }));

  useEffect(() => {
    if (fetchOncePos.current) return; // prevent double fetch
    fetchOncePos.current = true;
    const fetchPositions = async () => {
      try {
        const res = await api.get("/position");

        // Ensure we always store an array
        const data: Position[] = Array.isArray(res.data.data)
          ? res.data.data
          : [];
        setPositions(data);
      } catch (err) {
        if (import.meta.env.DEV) console.error("Failed to load positions:", err);
        setPositions([]);
      } finally {
        setLoadingPositions(false);
      }
    };

    fetchPositions();
  }, []);

  const positionOptions = useMemo<PositionOption[]>(() => {
    return positions.map((pos) => ({
      label: pos.name,
      value: Number(pos.id),
      department_id: Number(pos.department_id),
    }));
  }, [positions]);

  const filteredPositionOptions = useMemo<PositionOption[]>(() => {
    if (departmentId == null) return [];

    return positionOptions.filter((pos) => pos.department_id === departmentId);
  }, [departmentId, positionOptions]);

  return (
    <>
      <div className="row g-3">
        <div className="col-md-4">
          <FormSelect<Employee, number>
            name="department_id"
            label="Department"
            control={control}
            options={departmentOptions}
            rules={{ required: "Department is required" }}
            placeholder={
              loadingDepartments
                ? "Loading Departments..."
                : "Select Department"
            }
            disabled={loadingDepartments}
          />
        </div>
        <div className="col-md-4">
          <FormSelect<Employee, number>
            name="position_id"
            label="Position"
            control={control}
            options={filteredPositionOptions}
            rules={{
              required: "Position is required",
              validate: () =>
                filteredPositionOptions.length > 0 || "No positions available",
            }}
            placeholder={
              !departmentId
                ? "Select Department first"
                : loadingPositions
                ? "Loading Positions..."
                : "Select Position"
            }
            isClearable
            disabled={loadingPositions} // only disable during loading
          />
        </div>
      </div>
    </>
  );
}
