'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useEffect, useRef } from 'react';
import avatarImg from '../../../../../public/assets/images/avatar/avatar.png';
import UserIcon from '@/svg/header-svg/Profile/UserIcon';
import AddAccountIcon from '@/svg/header-svg/Profile/AddAccountIcon';
import LogOut from '@/svg/header-svg/Profile/LogOut';
import { useAuth } from '@/contexts/AuthContext';
import { getImageUrl } from '@/lib/utils/imageUrl';
//types
type TUserProps = {
  handleShowUserDrowdown: () => void;
  isOpenUserDropdown: boolean;
  closeUserDropdown: () => void;
};

const HeaderUserProfile = ({
  handleShowUserDrowdown,
  isOpenUserDropdown,
  closeUserDropdown,
}: TUserProps) => {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpenUserDropdown) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const root = containerRef.current;
      const target = event.target as Node | null;
      if (root && target && !root.contains(target)) {
        closeUserDropdown();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, { passive: true });
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
    };
  }, [isOpenUserDropdown, closeUserDropdown]);

  const handleLogout = () => {
    logout();
  };

  return (
    <>
      <div ref={containerRef} className="nav-item relative">
        {/* Button avoids href="#" which scrolls the page to the top */}
        <button
          type="button"
          id="userportfolio"
          onClick={handleShowUserDrowdown}
          aria-haspopup="menu"
          aria-expanded={isOpenUserDropdown}
          aria-label="Account menu"
          title="Account menu"
          className="user-profile-trigger group flex w-full max-w-full cursor-pointer items-center rounded-lg border-0 bg-transparent p-1.5 text-start font-inherit text-inherit transition-colors hover:bg-headingLight/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 dark:hover:bg-white/5 dark:focus-visible:ring-offset-card-dark"
        >
          <div className="user__portfolio">
            <div className="user__portfolio-thumb w-10 h-10 shrink-0 overflow-hidden rounded-full border-2 border-white/20 shadow-sm ring-2 ring-transparent transition-[box-shadow] group-hover:ring-primary/35">
              <Image
                src={getImageUrl(user?.avatar_url) || "/assets/images/avatar/avatar.png"}
                alt=""
                width={40}
                height={40}
                priority
                className="h-full w-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/assets/images/avatar/avatar.png";
                }}
              />
            </div>
            <div className="user__content">
              <h5>
                {user?.first_name || user?.last_name
                  ? `${user.first_name || ''} ${user.last_name || ''}`.trim()
                  : (typeof user?.name === 'object' ? (user.name as any)?.name : user?.name) || 'User'}
              </h5>
              <span>online</span>
            </div>
            <span
              className={`user__portfolio-chevron inline-flex shrink-0 items-center justify-center text-headingLight opacity-70 transition-transform dark:text-body-dark ${isOpenUserDropdown ? 'rotate-180' : ''}`}
              aria-hidden
            >
              <i className="fa-solid fa-chevron-down text-[11px] leading-none" />
            </span>
          </div>
        </button>
        {/* Conditional rendering of the dropdown */}
        {isOpenUserDropdown && (
          <div
            className={`user__dropdown ${isOpenUserDropdown ? 'user-enable' : ' '
              }`}
          >
            <ul>
              <li>
                <Link
                  href="/my-profile"
                  scroll={pathname !== '/my-profile'}
                >
                  <UserIcon />
                  Profile
                </Link>
              </li>
              {/* <li>
                <Link href="/auth/signup-basic">
                  <AddAccountIcon />
                  add acount
                </Link>
              </li> */}
              <li>
                <button onClick={handleLogout} className="flex items-center w-full gap-2">
                  <LogOut />
                  Log Out
                </button>
              </li>
            </ul>
          </div>
        )}
      </div>
    </>
  );
};

export default HeaderUserProfile;
