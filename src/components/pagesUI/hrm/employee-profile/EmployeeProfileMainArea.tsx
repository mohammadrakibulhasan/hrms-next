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
import SalaryHistory from "./SalaryHistory";
import SeparationDetails from "./SeparationDetails";
import ChangePassword from "./ChangePassword";
import EmployeeLeaveLimitsSection from "./EmployeeLeaveLimitsSection";
import { authService } from "@/services/authService";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const EmployeeProfileMainArea = ({ id }: idType) => {
  const { user: authUser, checkRole } = useAuth();

  const [user, setUser] = React.useState<any>(null);
  const [departments, setDepartments] = React.useState<any[]>([]);
  const [designations, setDesignations] = React.useState<any[]>([]);
  const [emergencyContacts, setEmergencyContacts] = React.useState<any[]>([]);

  const [isLoading, setIsLoading] = React.useState(true);
  const [isSilentLoading, setIsSilentLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const fetchCount = React.useRef(0);

  const fetchData = React.useCallback(async (isSilent = false) => {
    if (!id) return;
    if (isSilent) {
      setIsSilentLoading(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    try {
      const fetchItem = async (endpoint: string) => {
        try {
          return await apiService.get(endpoint);
        } catch (err: any) {
          console.error(`Failed to fetch ${endpoint}:`, err);
          return null;
        }
      };

      const [empRes, depRes, desRes] = await Promise.all([
        fetchItem(`/tenant/users/${id}`),
        fetchItem("/tenant/departments"),
        fetchItem("/tenant/designations")
      ]);

      if (empRes) {
        console.log('User Data:', empRes.data || empRes);
        setUser(empRes.data || empRes);
      } else {
        setError("Failed to load employee details. You might not have permission.");
      }

      if (depRes) {
        setDepartments(Array.isArray(depRes) ? depRes : (depRes.data || []));
      }
      if (desRes) {
        setDesignations(Array.isArray(desRes) ? desRes : (desRes.data || []));
      }
    } catch (err: any) {
      console.error('Failed to fetch profile data:', err);
      setError("An unexpected error occurred while loading profile data.");
      toast.error("Failed to load profile details");
    } finally {
      setIsLoading(false);
      setIsSilentLoading(false);
    }
  }, [id]);

  React.useEffect(() => {
    if (fetchCount.current === 0) {
      fetchData();
      fetchCount.current = 1;
    }
  }, [fetchData]);

  // Show loading state
  if (isLoading) {
    return (
      <div className="app__slide-wrapper">
        <div className="text-center p-8">
          <p>Loading user data...</p>
        </div>
      </div>
    );
  }

  // Show error if data fetching failed but user is supposedly authenticated
  if (error && !user) {
    return (
      <div className="app__slide-wrapper">
        <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
          <div className="bg-white p-10 rounded-2xl shadow-lg border border-red-100 max-w-md w-full text-center">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <i className="fa-solid fa-shield-halved text-4xl"></i>
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-3">Permission Denied</h3>
            <p className="text-slate-500 mb-8 leading-relaxed">
              {error || "You do not have the required permissions to view this employee profile. Please contact your administrator if you believe this is an error."}
            </p>
            <button
              onClick={() => window.location.href = "/"}
              className="w-full py-3 px-6 bg-slate-900 text-white rounded-xl font-semibold hover:bg-slate-800 transition-colors"
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Show unauthenticated if no user data and no error (shouldn't really happen with above logic)
  if (!user) {
    return (
      <div className="app__slide-wrapper">
        <div className="text-center p-8">
          <p>User profile not found or permission denied.</p>
        </div>
      </div>
    );
  }

  // Use the authenticated user's data if no specific id is provided
  const data = id ? { ...user, id } : user;



  return (
    <div className={`app__slide-wrapper${isSilentLoading ? " opacity-60 pointer-events-none" : ""}`}>
      {isSilentLoading && (
        <p className="mb-4 text-sm text-muted" role="status" aria-live="polite">
          Updating…
        </p>
      )}
        <Breadcrumb breadTitle="Employee Profile" subTitle="Home" />
        <div className="grid grid-cols-12 gap-x-4 sm:gap-x-6 gap-y-6 maxXs:gap-x-0 min-w-0 [&>div]:min-w-0">
          <PersonalInformation data={{ ...user, departments, designations }} employeeId={Number(id)} refetch={() => fetchData(true)} />
          <EmergencyContact data={{ ...user, emergencyContacts: user?.emergency_contacts }} employeeId={Number(id)} refetch={() => fetchData(true)} />
          {/* <SalaryHistory salary={user?.salary} increments={user?.increments || []} /> */}
          <EducationQualification data={user?.educations || []} employeeId={Number(id)} refetch={() => fetchData(true)} />
          <ExperienceDetails data={user?.experiences || []} employeeId={Number(id)} refetch={() => fetchData(true)} />
          <BankAccount data={user?.bank_accounts || []} employeeId={Number(id)} refetch={() => fetchData(true)} />
          {/* <Passport data={user?.passport || {}} employeeId={Number(id)} refetch={() => fetchData(true)} />
          <SocialProfile data={user?.social_links || {}} employeeId={Number(id)} refetch={() => fetchData(true)} /> */}
          <SeparationDetails data={user} />
          {/* {id ? <EmployeeLeaveLimitsSection employeeId={Number(id)} year={2026} /> : null} */}
          {(Number(authUser?.id) === Number(user?.id)) && (
            <ChangePassword />
          )}
        </div>
    </div>
  );
};

export default EmployeeProfileMainArea;
