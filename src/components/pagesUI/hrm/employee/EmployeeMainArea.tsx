"use client";
import Breadcrumb from "@/common/Breadcrumb/breadcrumb";
import React, { useCallback, useEffect, useState } from "react";
import EmployeeFilter from "./EmployeeFilter";

import EmployeeSingleCard from "@/components/common/EmployeeSingleCard";
import { apiService } from "@/services/apiService";
import { IEmployee } from "@/interface";
import AddNewEmployeeModal from "./AddNewEmployeeModal";
import { usePermission } from "@/hooks/usePermission";

const EmployeeMainArea = () => {
  const [employees, setEmployees] = useState<IEmployee[]>([]);

  const [loading, setLoading] = useState(true);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);
  const [filters, setFilters] = useState({
    name: "",
    id: "",
    designation: "",
    email: "",
    department: "",
    status: ""
  });
  const { checkPermission } = usePermission();

  const canCreateEmployee = checkPermission('create users');

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      // Build query params
      const params = new URLSearchParams();
      if (filters.name) params.append('name', filters.name);
      if (filters.id) params.append('employee_id', filters.id);
      if (filters.designation) params.append('designation_id', filters.designation);
      if (filters.email) params.append('email', filters.email);
      if (filters.department) params.append('department_id', filters.department);
      if (filters.status) params.append('status', filters.status);

      const response = await apiService.get(`/tenant/users?${params.toString()}`);
      if (response) {
        // Handle various response structures
        const data = Array.isArray(response) ? response : (response.data || []);
        setEmployees(data);
      }
    } catch (error) {
      console.error("Failed to fetch employees:", error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Debounce logic for automatic reloading
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEmployees();
    }, 500);
    return () => clearTimeout(timer);
  }, [fetchEmployees]);

  const handleFilterChange = (newFilters: { name: string; id: string; designation: string; email: string; department: string; status: string }) => {
    setFilters(newFilters);
  };

  const handleEdit = (id: number | undefined) => {
    if (id) {
      setSelectedEmployeeId(id);
      setAddModalOpen(true);
    }
  };

  const handleModalClose = (open: React.SetStateAction<boolean>) => {
    setAddModalOpen(open);

    // Resolve the value if it's a function
    const isOpen = typeof open === 'function' ? open(addModalOpen) : open;
    if (!isOpen) {
      setSelectedEmployeeId(null);
    }
  };

  return (
    <>
      <div className="app__slide-wrapper">
        <Breadcrumb breadTitle="Employee" subTitle="Home" />

        <div className="grid grid-cols-12 gap-x-6 maxXs:gap-x-0 items-center mb-6">
          <div className="col-span-12 lg:col-span-12">
            <EmployeeFilter onFilterChange={handleFilterChange} />
          </div>
          <div className="col-span-12 lg:col-span-12 text-right">
            {canCreateEmployee && (
              <button className="btn btn-primary" onClick={() => setAddModalOpen(true)}>
                <i className="fa-regular fa-plus mr-2"></i> Add Employee
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-10">Loading...</div>
        ) : (
          <div className="grid grid-cols-12 gap-x-6 maxXs:gap-x-0 gap-2">
            {employees?.map((employee, index) => (
              <EmployeeSingleCard key={index} employee={employee} onEdit={handleEdit} />
            ))}
            {employees.length === 0 && (
              <div className="col-span-12 text-center py-10">No employees found.</div>
            )}
          </div>
        )}

        <div className="flex justify-center mt-[20px] mb-[20px]">
          {/* Pagination Load More - implement later if needed */}
        </div>
      </div>

      <AddNewEmployeeModal open={addModalOpen} setOpen={handleModalClose} refetch={fetchEmployees} editId={selectedEmployeeId} />
    </>
  );
};

export default EmployeeMainArea;
