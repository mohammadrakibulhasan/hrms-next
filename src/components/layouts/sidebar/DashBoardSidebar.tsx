'use client';
import Image from 'next/image';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';
// import sidebarMainLogo from '../../../../public/assets/images/logo/logo.svg';
// import sidebarDarkLogo from '../../../../public/assets/images/logo/logo-white.svg';
import sidebarMainLogo from '../../../../public/assets/images/logo/black.png';
import sidebarDarkLogo from '../../../../public/assets/images/logo/logo.svg';
import useGlobalContext from '@/hooks/use-context';
import sidebarData from '@/data/sidebar-data';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { hasAccess, hasRole } from '@/lib/accessControl';

const DashBoardSidebar = () => {
  const { user } = useAuth();
  const { isCollapse, setIsCollapse, closeMobileSidebar } = useGlobalContext();
  const [linkId, setlinkId] = useState<number | null>(null);
  const [linkIdTwo, setlinkIdTwo] = useState<number | null>(null);
  const [linkIdThree, setlinkIdThree] = useState<number | null>(null);
  const [linkIdFour, setlinkIdFour] = useState<number | null>(null);
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({});
  const pathName = usePathname();

  /** Current route matches this menu href (exact or nested path under same segment). */
  const pathMatchesMenuLink = React.useCallback((href: string | undefined) => {
    if (!href || href === '#') return false;
    if (pathName === href) return true;
    if (href !== '/' && pathName.startsWith(`${href}/`)) return true;
    return false;
  }, [pathName]);

  const menuSubtreeHasActivePath = React.useCallback(
    (subItems: any[] | undefined): boolean => {
      if (!subItems?.length) return false;
      return subItems.some(
        (s) =>
          pathMatchesMenuLink(s.link) || menuSubtreeHasActivePath(s.subItems),
      );
    },
    [pathMatchesMenuLink],
  );

  // Filter sidebar data based on permissions
  const filteredSidebarData = React.useMemo(() => {
    if (!user) {
      // If no user, only show items with NO permissions requirement
      // or maybe show nothing? Assuming public items can be seen.
      // Actually, if we are in Dashboard, we expect a logged in user.
      // But let's filter safely.
    }

    // Helper to check if item is visible using central access rules.
    const isVisible = (item: any) => {
      const canAccess = hasAccess(user, {
        anyPermissions: item.permissions,
        anyRoles: item.roles,
      });
      if (!canAccess) return false;

      if (Array.isArray(item.excludeRoles) && item.excludeRoles.length > 0) {
        const hasExcludedRole = item.excludeRoles.some((role: string) => hasRole(user, role));
        if (hasExcludedRole) return false;
      }

      return true;
    };

    // Deep filter function
    const filterItems = (items: any[]): any[] => {
      return items
        .filter(item => isVisible(item)) // Check item's own permission
        .map(item => {
          if (item.subItems) {
            const filteredSub = filterItems(item.subItems);
            // If original had subItems but now empty, typically we might want to hide the parent
            // if the parent was ONLY a container. But here parents have links too?
            // Company (id 11) has no link (it's null or #?). Let's check data.
            // Company link is null/undefined in data? No, it implies it might be just a toggler.
            // In sidebar-data.ts:
            // { label: 'Company', icon: '...', subItems: [...] } -> Link is missing, so undefined.

            // So if link is missing/hash AND no subitems (after filter), hide it.
            if ((!item.link || item.link === '#') && filteredSub.length === 0) {
              return null;
            }
            return { ...item, subItems: filteredSub.length > 0 ? filteredSub : undefined };
          }
          return item;
        })
        .filter(Boolean); // Remove nulls
    };

    return sidebarData.map(category => {
      const filteredCatItems = filterItems(category.items);
      return { ...category, items: filteredCatItems };
    }).filter(category => category.items.length > 0);
  }, [user]);


  // Utility function to handle collapse behavior for screens with max-width: 1199px
  const handleCollapse = (shouldCollapse: boolean) => {
    if (window.matchMedia('(max-width: 1199px)').matches) {
      setIsCollapse(shouldCollapse);
    }
  };

  const handleClick = (id: number) => {
    if (linkId === id) {
      setlinkId(null);
      handleCollapse(true);
    } else {
      setlinkId(id);
      setlinkIdTwo(null);
      setlinkIdThree(null);
      setlinkIdFour(null);
      handleCollapse(true); // Expand when opening
    }
  };

  const handleClickTwo = (id: number) => {
    if (linkIdTwo === id) {
      setlinkIdTwo(null);
      handleCollapse(true); // Collapse when closing
    } else {
      setlinkIdTwo(id);
      setlinkIdThree(null);
      setlinkIdFour(null);
      handleCollapse(true); // Expand when opening
    }
  };

  const handleClickThree = (id: number) => {
    if (linkIdThree === id) {
      setlinkIdThree(null);
      handleCollapse(true); // Collapse when closing
    } else {
      setlinkIdThree(id);
      setlinkIdFour(null);
      handleCollapse(true); // Expand when opening
    }
  };

  const handleClickFour = (id: number) => {
    if (linkIdFour === id) {
      setlinkIdFour(null);
      handleCollapse(true); // Collapse when closing
    } else {
      setlinkIdFour(id);
      handleCollapse(true); // Expand when opening
    }
  };

  // UseEffect to find and set the active menu based on the current path
  useEffect(() => {
    const findLayerIds = () => {
      let foundFirstLayerId = null;
      let foundSecondLayerId = null;
      let foundThirdLayerId = null;

      // Iterate through sidebarData to find the object that matches the pathName
      filteredSidebarData.forEach((category) => {
        category.items.forEach((item) => {
          // Check if the current pathName matches the link of the first level
          if (item.link === pathName) {
            foundFirstLayerId = item.id; // First Layer ID
            foundSecondLayerId = null; // Reset second-level ID
            foundThirdLayerId = null; // Reset third-level ID
          } else if (item.subItems) {
            // Check within subItems recursively for the second layer
            item.subItems.forEach((subItem: any, subItemIndex: number) => {
              if (subItem.link === pathName) {
                foundFirstLayerId = item.id; // First Layer ID
                foundSecondLayerId = subItemIndex; // Second Layer ID
                foundThirdLayerId = null; // Reset third-level ID
              } else if (subItem.subItems) {
                subItem.subItems.forEach((thirdSubMenu: any, thirdSubIndex: number) => {
                  if (thirdSubMenu.link === pathName) {
                    foundFirstLayerId = item.id; // First Layer ID
                    foundSecondLayerId = subItemIndex; // Second Layer ID
                    foundThirdLayerId = thirdSubIndex; // Third Layer ID
                  }
                });
              }
            });
          }
        });
      });

      // Set the found ids in state
      setlinkId(foundFirstLayerId);
      setlinkIdTwo(foundSecondLayerId);
      setlinkIdThree(foundThirdLayerId);
    };

    // Call the function to find the matching object when pathName changes
    findLayerIds();
  }, [pathName, filteredSidebarData]); // Re-run the effect whenever pathName changes

  useEffect(() => {
    setOpenCategories((prev) => {
      if (Object.keys(prev).length > 0) return prev;
      const initialState: Record<string, boolean> = {};
      filteredSidebarData.forEach((_, categoryIndex) => {
        initialState[`category-${categoryIndex}`] = true;
      });
      return initialState;
    });
  }, [filteredSidebarData]);

  const toggleCategory = (categoryKey: string) => {
    setOpenCategories((prev) => ({ ...prev, [categoryKey]: !prev[categoryKey] }));
  };

  return (
    <>
      <div
        className={`app-sidebar ${isCollapse ? 'collapsed close_sidebar' : ''}`}
      >
        <div className="main-sidebar-header overflow-hidden bg-white dark:bg-card-dark">
          <Link href="/" onClick={closeMobileSidebar} className="header-logo flex h-full w-full items-center">
            <Image
              className="main-logo h-auto max-h-10 w-auto object-contain"
              src={sidebarMainLogo}
              priority
              alt="logo"
            />
            <Image
              className="dark-logo h-auto max-h-10 w-auto object-contain"
              src={sidebarDarkLogo}
              priority
              alt="logo"
            />
          </Link>
        </div>

        <div className="common-scrollbar max-h-screen overflow-y-auto pb-4">
          <nav className="main-menu-container nav nav-pills flex-column sub-open mt-[80px]">
            <ul className="main-menu" style={{ display: 'block' }}>
              {filteredSidebarData.map((category, categoryIndex) => (
                <React.Fragment key={`category-${categoryIndex}`}>
                  <li className="sidebar__menu-category">
                    <button
                      type="button"
                      onClick={() => toggleCategory(`category-${categoryIndex}`)}
                      className="flex w-full items-center justify-between !text-inherit"
                      aria-expanded={openCategories[`category-${categoryIndex}`] ?? true}
                    >
                      <span className="category-name">{category.category}</span>
                      <i
                        className={`fa-regular fa-angle-down text-[10px] transition-transform duration-300 ${
                          openCategories[`category-${categoryIndex}`] ?? true ? "rotate-180" : ""
                        }`}
                      ></i>
                    </button>
                  </li>
                  <li
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
                      openCategories[`category-${categoryIndex}`] ?? true
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <ul className="overflow-hidden">
                      {category.items.map((item) => (
                        <li
                          key={`category-${categoryIndex}-item-${item.id}`}
                          className={
                            item.subItems?.length
                              ? `slide has-sub ${linkId === item.id || menuSubtreeHasActivePath(item.subItems) ? 'open' : ''}`
                              : ''
                          }
                        >
                          <Link
                            onClick={(e) => {
                              if (!item.link || item.link === '#') {
                                e.preventDefault(); // Prevent navigation when the link is "#"
                              } else {
                                closeMobileSidebar();
                              }
                              handleClick(item.id); // Handle the menu toggle
                            }}
                            href={item.link || '#'}
                            className={`sidebar__menu-item ${linkId === item.id || pathMatchesMenuLink(item.link) || menuSubtreeHasActivePath(item.subItems) ? 'active' : ''
                              }`}
                          >
                            {item.icon && (
                              <div className="side-menu__icon">
                                <i className={item.icon}></i>
                              </div>
                            )}
                            <span className="sidebar__menu-label">
                              {item.label}
                            </span>
                            {item.subItems && (
                              <i className="fa-regular fa-angle-down side-menu__angle"></i>
                            )}
                          </Link>

                          {item.subItems && (
                            <ul
                              className={
                                linkId === item.id || menuSubtreeHasActivePath(item.subItems)
                                  ? `sidebar-menu child1 active submenu-visible`
                                  : `sidebar-menu child1`
                              }
                              style={{
                                display:
                                  linkId === item.id || menuSubtreeHasActivePath(item.subItems)
                                    ? 'block'
                                    : 'none',
                              }}
                            >
                              {item.subItems.map((subOne: any, index: number) => (
                                <li
                                  key={`category-${categoryIndex}-item-${item.id}-sub1-${index}`}
                                  className={`slide has-sub ${linkIdTwo === index || menuSubtreeHasActivePath(subOne.subItems) ? 'open' : ''
                                    }`}
                                >
                                  <Link
                                    onClick={() => {
                                      if (subOne.link && subOne.link !== '#') {
                                        closeMobileSidebar();
                                      }
                                      handleClickTwo(index);
                                    }}
                                    href={subOne.link || '/'}
                                    className={`sidebar__menu-item ${pathMatchesMenuLink(subOne.link) || linkIdTwo === index ? 'active' : ''
                                      }`}
                                  >
                                    {subOne.label}
                                    {subOne.subItems && (
                                      <i className="fa-regular fa-angle-down side-menu__angle"></i>
                                    )}
                                  </Link>
                                  {subOne.subItems && (
                                    <ul
                                      className="sidebar-menu child2"
                                      style={{
                                        display:
                                          linkIdTwo === index || menuSubtreeHasActivePath(subOne.subItems)
                                            ? 'block'
                                            : 'none',
                                      }}
                                    >
                                      {subOne.subItems.map((subTwo: any, subIndex: number) => (
                                        <li
                                          key={`category-${categoryIndex}-item-${item.id}-sub1-${index}-sub2-${subIndex}`}
                                          className={`slide has-sub ${linkIdThree === subIndex ? 'open' : ''
                                            }`}
                                        >
                                          <Link
                                            onClick={() => {
                                              if (subTwo.link && subTwo.link !== '#') {
                                                closeMobileSidebar();
                                              }
                                              handleClickThree(subIndex);
                                            }}
                                            href={subTwo.link || '#'}
                                            className={`sidebar__menu-item ${pathMatchesMenuLink(subTwo.link) || linkIdThree === subIndex
                                              ? 'active'
                                              : ''
                                              }`}
                                          >
                                            {subTwo.label}
                                            {subTwo.subItems && (
                                              <i className="fa-regular fa-angle-down side-menu__angle"></i>
                                            )}
                                          </Link>
                                          {subTwo.subItems && (
                                            <ul
                                              className="sidebar-menu child3"
                                              style={{
                                                display:
                                                  linkIdThree === subIndex
                                                    ? 'block'
                                                    : 'none',
                                              }}
                                            >
                                              {subTwo.subItems.map(
                                                (subThree: any, subThreeIndex: number) => (
                                                  <li
                                                    key={`category-${categoryIndex}-item-${item.id}-sub1-${index}-sub2-${subIndex}-sub3-${subThreeIndex}`}
                                                    className={`slide ${subThree.subItems
                                                      ? 'has-sub'
                                                      : ''
                                                      }`}
                                                  >
                                                    <Link
                                                      href={subThree.link || '#'}
                                                      onClick={() => {
                                                        if (subThree.link && subThree.link !== '#') {
                                                          closeMobileSidebar();
                                                        }
                                                      }}
                                                      className="sidebar__menu-item"
                                                    >
                                                      {subThree.label}
                                                    </Link>
                                                  </li>
                                                )
                                              )}
                                            </ul>
                                          )}
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      ))}
                    </ul>
                  </li>
                </React.Fragment>
              ))}
            </ul>
          </nav>
        </div>
      </div>
      <div className="app__offcanvas-overlay"></div>
      <div
        onClick={closeMobileSidebar}
        className={`app__offcanvas-overlay ${isCollapse ? 'overlay-open' : ''}`}
      ></div>
    </>
  );
};

export default DashBoardSidebar;
