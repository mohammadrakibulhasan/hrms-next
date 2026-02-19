'use client';
import Image from 'next/image';
import React, { useState } from 'react';
import handImg from '../../../../public/assets/images/shape/hand.png';
import HeaderAction from './components/HeaderAction';
import useGlobalContext from '@/hooks/use-context';
import sidebarData from '@/data/sidebar-data';
import Link from 'next/link';
import { SidebarCategory } from '@/interface';
import { useAuth } from '@/contexts/AuthContext';

const DashboardHeader = () => {
  const { sidebarHandle } = useGlobalContext();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [searchResultData, setSearchResultData] = useState<
    SidebarCategory[] | null
  >([]);

  // console.log('DashboardHeader - User object:', user);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toLowerCase();
    setSearchQuery(value);
    setShowResults(value.trim().length > 0);

    if (value.trim().length > 0) {
      // Filter data
      const filteredData = sidebarData
        .map((category) => {
          const filteredItems = category.items
            .map((item) => {
              // Filter subItems
              const filteredSubItems = item.subItems?.filter((subItem) =>
                subItem.label.toLowerCase().includes(value)
              );

              // Include item if it matches or any of its subItems match
              if (
                item.label.toLowerCase().includes(value) ||
                (filteredSubItems && filteredSubItems.length > 0)
              ) {
                return { ...item, subItems: filteredSubItems || item.subItems };
              }

              return null;
            })
            .filter(Boolean); // Remove null values

          // Include category if it contains filtered items
          if (filteredItems.length > 0) {
            return { ...category, items: filteredItems };
          }

          return null;
        })
        .filter(Boolean) as SidebarCategory[]; // Remove null values

      setSearchResultData(filteredData);
    } else {
      setSearchResultData([]);
    }
  };

  return (
    <>
      {/* -- App header area start -- */}
      <div className="app__header__area">
        <div className="app__header-inner">
          <div className="app__header-left">
            <div className="flex">
              <button
                id="sidebar__active"
                onClick={sidebarHandle}
                className="app__header-toggle"
              >
                <div className="bar-icon-2">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </button>
            </div>

            <h2 className="header__title">
              Hello{" "}
              {user?.first_name && user?.last_name
                ? `${user.first_name} ${user.last_name}`
                : user?.name || "User"}
            </h2>

          </div>
          <div className="app__header-right">
            <HeaderAction />
          </div>
        </div>
      </div>
      <div className="body__overlay"></div>
      {/* -- App header area end -- */}
    </>
  );
};



export default DashboardHeader;
