"use client";
import React from "react";
import Breadcrumb from "@/common/Breadcrumb/breadcrumb";
import { idType } from "@/interface/common.interface";
import PersonalInformation from "./PersonalInformation";
import EmergencyContact from "./EmergencyContact";
import EducationQualification from "./EducationQualification";
import ExperienceDetails from "./ExperienceDetails";
import BankAccount from "./BankAccount";
import SocialProfile from "./SocialProfile";
import Passport from "./Passport";
import { authService } from "@/services/authService";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";

const EmployeeProfileMainArea = ({ id }: idType) => {
  // Temporarily bypass the useAuth hook due to module bundling issues
  const [user, setUser] = React.useState<any>(null);
  const [departments, setDepartments] = React.useState<any[]>([]);
  const [designations, setDesignations] = React.useState<any[]>([]);
  const [emergencyContacts, setEmergencyContacts] = React.useState<any[]>([]);

  const [isLoading, setIsLoading] = React.useState(true);
  const fetchCount = React.useRef(0);

  const fetchData = React.useCallback(async () => {
    if (!id) return;
    setIsLoading(true);

    try {
      const [empRes, depRes, desRes] = await Promise.all([
        apiService.get(`/tenant/users/${id}`),
        apiService.get("/tenant/departments"),
        apiService.get("/tenant/designations")
      ]);

      if (empRes) {
        console.log('User Data:', empRes.data || empRes); // Debugging
        setUser(empRes.data || empRes);
      }
      if (depRes) {
        setDepartments(Array.isArray(depRes) ? depRes : (depRes.data || []));
      }
      if (desRes) {
        setDesignations(Array.isArray(desRes) ? desRes : (desRes.data || []));
      }
    } catch (error) {
      console.error('Failed to fetch employee details:', error);
      toast.error("Failed to load employee details");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  React.useEffect(() => {
    if (fetchCount.current === 0) {
      fetchData();
      fetchCount.current = 1;
    }
  }, [fetchData]);

  // Show loading state while authentication is being checked
  if (isLoading) {
    return (
      <div className="app__slide-wrapper">
        <div className="text-center p-8">
          <p>Loading user data...</p>
        </div>
      </div>
    );
  }

  // Show error if user is not authenticated
  if (!user) {
    return (
      <div className="app__slide-wrapper">
        <div className="text-center p-8">
          <p>Please log in to view your profile.</p>
        </div>
      </div>
    );
  }

  // Use the authenticated user's data if no specific id is provided
  const data = id ? { ...user, id } : user;



  return (
    <>
      <div className="app__slide-wrapper">
        <Breadcrumb breadTitle="Employee Profile" subTitle="Home" />
        <div className="grid grid-cols-12 gap-x-6 maxXs:gap-x-0">
          <PersonalInformation data={{ ...user, departments, designations }} employeeId={Number(id)} refetch={fetchData} />
          <EmergencyContact data={{ ...user, emergencyContacts: user?.emergency_contacts }} employeeId={Number(id)} refetch={fetchData} />
          {/* <EducationQualification data={user?.educations || []} employeeId={Number(id)} refetch={fetchData} />
          <ExperienceDetails data={user?.experiences || []} employeeId={Number(id)} refetch={fetchData} />
          <BankAccount data={user?.bank_accounts || []} employeeId={Number(id)} refetch={fetchData} />
          <Passport data={user?.passport || {}} employeeId={Number(id)} refetch={fetchData} />
          <SocialProfile data={user?.social_links || {}} employeeId={Number(id)} refetch={fetchData} /> */}
        </div>
      </div>
    </>
  );
};

export default EmployeeProfileMainArea;
