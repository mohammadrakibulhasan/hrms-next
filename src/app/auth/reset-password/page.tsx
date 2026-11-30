import ResetPasswordCoverForm from '@/form/auth/reset-password-basic/cover-form';
import Image from 'next/image';
import Link from 'next/link';
import React, { Suspense } from 'react';
// import logoSvg from '../../../../../public/assets/images/logo/logo.svg';
// import logoWhite from '../../../../../public/assets/images/logo/logo-white.svg';

import sidebarMainLogo from '../../../../public/assets/images/logo/black.png';
import sidebarDarkLogo from '../../../../public/assets/images/logo/logo.svg';

import passwordimg from '../../../../public/assets/images/sign/my-passward.png';

const ResetPasswordCoverPage = () => {
  return (
    <>
      <div className="authentication-wrapper cover-authentication">
        <div className="authentication-inner grid grid-cols-12 gap-5 ps-3 pe-3">
          {/* -- Reset image -- */}
          {/* <div className="hidden md:flex col-span-6 lg:col-span-7 p-0">
            <div className="authentication-image flex justify-center items-center">
              <Image
                src={passwordimg}
                style={{ width: 'auto', height: 'auto' }}
                priority
                alt="image"
              />
            </div>
          </div> */}
          {/* -- Reset image -- */}

          {/* -- reset password area start -- */}
          <div className="flex col-span-12 md:col-span-12 lg:col-span-12 items-center justify-center">
            <div className="card__wrapper no-height">
              <div className="authentication-top text-center mb-[20px]">
                <Link href="#" className="authentication-logo logo-black">
                  <Image
                    style={{ width: '100%', height: 'auto' }}
                    src={sidebarMainLogo}
                    alt="logo"
                  />
                </Link>
                <Link href="#" className="authentication-logo logo-white">
                  <Image
                    style={{ width: '100%', height: 'auto' }}
                    src={sidebarDarkLogo}
                    alt="logo"
                  />
                </Link>
                <h4 className="mb-[15px]">Reset Password</h4>
                {/* <p className="mb-[15px]">for nairamuskan@manez.com</p> */}
              </div>
              {/* reset form */}
              {/* useSearchParams() in the form needs a Suspense boundary for static prerender */}
              <Suspense fallback={null}>
                <ResetPasswordCoverForm />
              </Suspense>
              {/* reset form */}
            </div>
          </div>
          {/* -- reset password area start -- */}
        </div>
      </div>
    </>
  );
};

export default ResetPasswordCoverPage;
