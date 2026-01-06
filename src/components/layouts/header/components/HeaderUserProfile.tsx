import Image from 'next/image';
import Link from 'next/link';
import React from 'react';
import avatarImg from '../../../../../public/assets/images/avatar/avatar.png';
import UserIcon from '@/svg/header-svg/Profile/UserIcon';
import AddAccountIcon from '@/svg/header-svg/Profile/AddAccountIcon';
import LogOut from '@/svg/header-svg/Profile/LogOut';
import { useAuth } from '@/contexts/AuthContext';
//types
type TUserProps = {
  handleShowUserDrowdown: () => void;
  isOpenUserDropdown: boolean;
};

const HeaderUserProfile = ({
  handleShowUserDrowdown,
  isOpenUserDropdown,
}: TUserProps) => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <>
      <div className="nav-item relative">
        {/* Clickable profile icon */}
        <Link id="userportfolio" href="#" onClick={handleShowUserDrowdown}>
          <div className="user__portfolio">
            <div className="user__portfolio-thumb">
              <Image src={avatarImg} alt="img not found" />
            </div>
            <div className="user__content">
              <h5>{typeof user?.name === 'object' ? ((user.name as any).name || 'User') : (user?.name || 'User')}</h5>
              <span>online</span>
            </div>
          </div>
        </Link>
        {/* Conditional rendering of the dropdown */}
        {isOpenUserDropdown && (
          <div
            className={`user__dropdown ${isOpenUserDropdown ? 'user-enable' : ' '
              }`}
          >
            <ul>
              {/* <li>
                <Link href="/hrm/employee-profile">
                  <UserIcon />
                  Profile
                </Link>
              </li>
              <li>
                <Link href="/auth/signup-basic">
                  <AddAccountIcon />
                  add acount
                </Link>
              </li> */}
              <li>
                <button onClick={handleLogout} className="flex items-center w-full">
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
