"use client";
import React, { useEffect, useState } from "react";
import { FormControl, MenuItem, Select, SelectChangeEvent } from "@mui/material";
import { apiService } from "@/services/apiService";
import { IDesignationsData, IDepartment } from "@/interface/common.interface";

interface EmployeeFilterProps {
  onFilterChange: (filters: { name: string; id: string; designation: string; email: string; department: string; status: string }) => void;
}

const EmployeeFilter = ({ onFilterChange }: EmployeeFilterProps) => {
  const [designations, setDesignations] = useState<IDesignationsData[]>([]);
  const [departments, setDepartments] = useState<IDepartment[]>([]);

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
      <div className="grid grid-cols-12 gap-x-5 maxXs:gap-x-0 mb-[20px]">
        <div className="col-span-12 md:col-span-6 xxl:col-span-2">
          <div className="card__wrapper">
            <div className="search-box">
              <input
                type="text"
                className="form-control"
                placeholder="Employee Name"
                value={filters.name}
                onChange={(e) => handleChange("name", e.target.value)}
              />
            </div>
          </div>
        </div>
        <div className="col-span-12 md:col-span-6 xxl:col-span-2">
          <div className="card__wrapper">
            <div className="search-box">
              <input
                type="text"
                className="form-control"
                placeholder="Employee ID"
                value={filters.id}
                onChange={(e) => handleChange("id", e.target.value)}
              />
            </div>
          </div>
        </div>
        <div className="col-span-12 md:col-span-6 xxl:col-span-2">
          <div className="card__wrapper">
            <div className="search-box">
              <input
                type="text"
                className="form-control"
                placeholder="Email"
                value={filters.email}
                onChange={(e) => handleChange("email", e.target.value)}
              />
            </div>
          </div>
        </div>
        <div className="col-span-12 md:col-span-6 xxl:col-span-2">
          <div className="card__wrapper">
            <div className="from__input-box select-wrapper">
              <div className="mz-default-select">
                <FormControl sx={{ m: 1, minWidth: '100%' }}>
                  <Select
                    displayEmpty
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
        </div>
        <div className="col-span-12 md:col-span-6 xxl:col-span-2">
          <div className="card__wrapper">
            <div className="from__input-box select-wrapper">
              <div className="mz-default-select">
                <FormControl sx={{ m: 1, minWidth: '100%' }}>
                  <Select
                    displayEmpty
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
        </div>
        <div className="col-span-12 md:col-span-6 xxl:col-span-2">
          <div className="card__wrapper">
            <div className="from__input-box select-wrapper">
              <div className="mz-default-select">
                <FormControl sx={{ m: 1, minWidth: '100%' }}>
                  <Select
                    displayEmpty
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
      </div>
    </>
  );
};

export default EmployeeFilter;
