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

const EmployeeProfileMainArea = ({ id }: idType) => {
  // Temporarily bypass the useAuth hook due to module bundling issues
  const [user, setUser] = React.useState<any>(null);
  const [departments, setDepartments] = React.useState<any[]>([]);
  const [designations, setDesignations] = React.useState<any[]>([]);
  const [emergencyContacts, setEmergencyContacts] = React.useState<any[]>([]);
  
  const [isLoading, setIsLoading] = React.useState(true);
  const fetchUserRef = React.useRef(false);

  React.useEffect(() => {
    const fetchUser = async () => {
      if (fetchUserRef.current) return;
      fetchUserRef.current = true;
      
      try {
        const userInfo = await authService.getUserInfo();
        const userData = (userInfo as any).user || userInfo;
        setUser(userData);
        setDepartments((userInfo as any).departments || []);
        setDesignations((userInfo as any).designations || []);
        setEmergencyContacts((userInfo as any).emergencyContacts || []);
      } catch (error) {
        console.error('Failed to fetch user info:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();

    return () => {
      fetchUserRef.current = false;
    };
  }, []);
  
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
          <PersonalInformation data={{...data, departments, designations}} />
          <EmergencyContact data={{...data, emergencyContacts}} />
          {/* <EducationQualification />
          <ExperienceDetails />
          <BankAccount />
          <Passport />
          <SocialProfile /> */}
        </div>
      </div>
    </>
  );
};

export default EmployeeProfileMainArea;
