import SummarySingleCard from "@/components/common/SummarySingleCard";
import React, { useEffect, useState } from "react";
import { apiService } from "@/services/apiService";

const DashboardDetailsCards = () => {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    onLeaveEmployees: 0,
  });

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const response = await apiService.get("/tenant/dashboard");
        if (response) {
          // Assuming response structure based on common patterns, adjust if needed
          // If the API returns directly the object or inside a data property
          const data = response.data || response;
          setStats({
            totalEmployees: data.total_employees || 0,
            onLeaveEmployees: data.on_leave_employees || 0,
          });
        }
      } catch (error) {
        console.error("Failed to fetch dashboard stats:", error);
      }
    };

    fetchDashboardStats();
  }, []);

  const cardsData = [
    {
      iconClass: "fa-sharp fa-regular fa-user",
      title: "Total Employee",
      value: stats.totalEmployees,
      description: "Than Last Year",
      percentageChange: "+10%",
      isIncrease: true,
    },
    {
      iconClass: "fa-sharp fa-regular fa-house-person-leave",
      title: "On Leave Employee",
      value: stats.onLeaveEmployees,
      description: "Than Last Month",
      percentageChange: "+2.15%",
      isIncrease: true,
    },
    // {
    //   iconClass: "fa-sharp fa-regular fa-gear",
    //   title: "Total Project",
    //   value: 313,
    //   description: "Than Last Month",
    //   percentageChange: "+5.15%",
    //   isIncrease: true,
    // },
    // {
    //   iconClass: "fa-light fa-badge-check",
    //   title: "Compleat Project",
    //   value: 150,
    //   description: "Than Last Month",
    //   percentageChange: "+5.5%",
    //   isIncrease: false,
    // },
    // {
    //   iconClass: "fa-sharp fa-regular fa-users",
    //   title: "Total Client",
    //   value: 151,
    //   description: "Than Last Month",
    //   percentageChange: "+2.15%",
    //   isIncrease: true,
    // },
    // {
    //   iconClass: "fa-regular fa-arrow-up-right-dots",
    //   title: "Total Revenue",
    //   value: "$55",
    //   description: "Than Last Month",
    //   percentageChange: "+2.15%",
    //   isIncrease: true,
    // },
    // {
    //   iconClass: "fa-sharp fa-light fa-suitcase",
    //   title: "Total Jobs",
    //   value: 55,
    //   description: "Than Last Month",
    //   percentageChange: "+2.15%",
    //   isIncrease: true,
    // },
    // {
    //   iconClass: "icon-tickets1",
    //   title: "Total Ticket",
    //   value: 55,
    //   description: "Than Last Month",
    //   percentageChange: "+2.15%",
    //   isIncrease: true,
    // },
  ];

  return (
    <>
      {cardsData.map((card, index) => (
        <div key={index} className="col-span-12 sm:col-span-6 xxl:col-span-6">
          <SummarySingleCard {...card} />
        </div>
      ))}
    </>
  );
};

export default DashboardDetailsCards;
