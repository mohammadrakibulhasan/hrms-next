import React from 'react';
import CountUp from 'react-countup';

interface LeaveCategorySummaryProps {
    data: any;
}

const LeaveCategorySummary = ({ data }: LeaveCategorySummaryProps) => {
    return (
        <>
            <div className="col-span-12 md:col-span-6 xl:col-span-3">
                <div className="card__wrapper">
                    <div className="card__header-title">
                        <h5 className="title">Total Categories</h5>
                    </div>
                    <div className="d-flex align-items-center">
                        <span className="text-[24px] font-bold text-heading">
                            <CountUp end={data?.total_categories || 0} duration={3} />
                        </span>
                    </div>
                </div>
            </div>
            <div className="col-span-12 md:col-span-6 xl:col-span-3">
                <div className="card__wrapper">
                    <div className="card__header-title">
                        <h5 className="title">Active Categories</h5>
                    </div>
                    <div className="d-flex align-items-center">
                        <span className="text-[24px] font-bold text-success">
                             <CountUp end={data?.active_categories || 0} duration={3} />
                        </span>
                    </div>
                </div>
            </div>
            <div className="col-span-12 md:col-span-6 xl:col-span-3">
                <div className="card__wrapper">
                    <div className="card__header-title">
                        <h5 className="title">Paid Categories</h5>
                    </div>
                    <div className="d-flex align-items-center">
                         <span className="text-[24px] font-bold text-info">
                             <CountUp end={data?.paid_categories || 0} duration={3} />
                         </span>
                    </div>
                </div>
            </div>
             <div className="col-span-12 md:col-span-6 xl:col-span-3">
                <div className="card__wrapper">
                    <div className="card__header-title">
                        <h5 className="title">Req. Docs</h5>
                    </div>
                    <div className="d-flex align-items-center">
                         <span className="text-[24px] font-bold text-warning">
                             <CountUp end={data?.require_documentation || 0} duration={3} />
                         </span>
                    </div>
                </div>
            </div>
        </>
    );
};

export default LeaveCategorySummary;
