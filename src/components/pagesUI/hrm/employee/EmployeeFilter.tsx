"use client";
import React, { useEffect, useState } from "react";
import { FormControl, MenuItem, Select, SelectChangeEvent } from "@mui/material";
import { apiService } from "@/services/apiService";
import { IDesignationsData, IDepartment } from "@/interface/common.interface";
import { usePermission } from "@/hooks/usePermission";

interface EmployeeFilterProps {
  onFilterChange: (filters: { name: string; id: string; designation: string; email: string; department: string; status: string }) => void;
}

const EmployeeFilter = ({ onFilterChange }: EmployeeFilterProps) => {
  const [designations, setDesignations] = useState<IDesignationsData[]>([]);
  const [departments, setDepartments] = useState<IDepartment[]>([]);
  const { checkPermission } = usePermission();
  const [filters, setFilters] = useState({
    name: "",
    id: "",
    designation: "",
    email: "",
    department: "",
    status: ""
  });

  // Fetch dynamic data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const desRes = await apiService.get("/tenant/designations");
        if (desRes) {
          const data = Array.isArray(desRes) ? desRes : (desRes.data || []);
          setDesignations(data);
        }

        const depRes = await apiService.get("/tenant/departments");
        if (depRes) {
          const data = Array.isArray(depRes) ? depRes : (depRes.data || []);
          setDepartments(data);
        }
      } catch (err) {
        console.error("Failed to fetch dropdown data", err);
      }
    };
    fetchData();
  }, []);

  const handleChange = (field: string, value: string) => {
    const newFilters = { ...filters, [field]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleSelectChange = (event: SelectChangeEvent<string>, field: string) => {
    handleChange(field, event.target.value);
  };

  return (
    <>
      <div
        className={[
          "mb-5 grid w-full min-w-0 gap-3 sm:gap-4",
          "[grid-template-columns:repeat(auto-fit,minmax(min(100%,12.5rem),1fr))]",
        ].join(" ")}
      >
        <div className="card__wrapper min-w-0">
          <div className="search-box min-w-0">
            <input
              type="text"
              className="form-control w-full min-w-0"
              placeholder="Employee Name"
              value={filters.name}
              onChange={(e) => handleChange("name", e.target.value)}
            />
          </div>
        </div>
        <div className="card__wrapper min-w-0">
          <div className="search-box min-w-0">
            <input
              type="text"
              className="form-control w-full min-w-0"
              placeholder="Employee ID"
              value={filters.id}
              onChange={(e) => handleChange("id", e.target.value)}
            />
          </div>
        </div>
        <div className="card__wrapper min-w-0">
          <div className="search-box min-w-0">
            <input
              type="text"
              className="form-control w-full min-w-0"
              placeholder="Email"
              value={filters.email}
              onChange={(e) => handleChange("email", e.target.value)}
            />
          </div>
        </div>
        {checkPermission('view designations') && (
        <div className="card__wrapper min-w-0">
          <div className="from__input-box select-wrapper min-w-0">
            <div className="mz-default-select min-w-0">
              <FormControl sx={{ m: 0, minWidth: 0, width: "100%" }}>
                <Select
                  displayEmpty
                  fullWidth
                  value={filters.designation}
                  onChange={(e) => handleSelectChange(e, "designation")}
                  renderValue={(selected) => {
                    if (selected.length === 0) {
                      return <span className="text-gray-400">Designation</span>;
                    }
                    const selectedDesignation = designations.find(d => String(d.id) === selected || d.name === selected);
                    return selectedDesignation ? selectedDesignation.name : selected;
                  }}
                  MenuProps={{
                    disableScrollLock: true,
                  }}
                  sx={{
                    '.MuiSelect-select': {
                      padding: '10px 14px',
                    }
                  }}
                >
                  <MenuItem value="">
                    <em>All Designations</em>
                  </MenuItem>
                  {designations.map((option) => (
                    <MenuItem key={option.id} value={String(option.id)} className="menu-item">
                      {option.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </div>
          </div>
        </div>
        )}
        {checkPermission('view departments') && (
        <div className="card__wrapper min-w-0">
          <div className="from__input-box select-wrapper min-w-0">
            <div className="mz-default-select min-w-0">
              <FormControl sx={{ m: 0, minWidth: 0, width: "100%" }}>
                <Select
                  displayEmpty
                  fullWidth
                  value={filters.department}
                  onChange={(e) => handleSelectChange(e, "department")}
                  renderValue={(selected) => {
                    if (selected.length === 0) {
                      return <span className="text-gray-400">Department</span>;
                    }
                    const selectedDep = departments.find(d => String(d.id) === selected);
                    return selectedDep ? selectedDep.name : selected;
                  }}
                  MenuProps={{
                    disableScrollLock: true,
                  }}
                  sx={{
                    '.MuiSelect-select': {
                      padding: '10px 14px',
                    }
                  }}
                >
                  <MenuItem value="">
                    <em>All Departments</em>
                  </MenuItem>
                  {departments.map((option) => (
                    <MenuItem key={option.id} value={String(option.id)} className="menu-item">
                      {option.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </div>
          </div>
        </div>
        )}
        <div className="card__wrapper min-w-0">
          <div className="from__input-box select-wrapper min-w-0">
            <div className="mz-default-select min-w-0">
              <FormControl sx={{ m: 0, minWidth: 0, width: "100%" }}>
                <Select
                  displayEmpty
                  fullWidth
                  value={filters.status || "active"}
                  onChange={(e) => handleSelectChange(e, "status")}
                  renderValue={(selected) => {
                    if (selected.length === 0) {
                      return <span className="text-gray-400">Status</span>;
                    }
                    return selected === "active" ? "Active" : "Inactive";
                  }}
                  MenuProps={{
                    disableScrollLock: true,
                  }}
                  sx={{
                    '.MuiSelect-select': {
                      padding: '10px 14px',
                    }
                  }}
                >
                  <MenuItem value="">
                    <em>All Status</em>
                  </MenuItem>
                  <MenuItem value="active" className="menu-item">Active</MenuItem>
                  <MenuItem value="inactive" className="menu-item">Inactive</MenuItem>
                </Select>
              </FormControl>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default EmployeeFilter;
