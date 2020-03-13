import React from 'react';
import { Link } from 'react-router-dom';

const SetupOwner = () => {
  return (
    <div className="bg-white border border-gray-400 flex flex-col items-center justify-center mt-8 p-12 shadow-md w-full">
      <h1 className="font-bold mb-4 text-xl text-gray-900">
        Please set up your account owner trait first
      </h1>
      <p>
        You can then assign teammates to each account.{' '}
        <Link
          to="/sherlock-settings/owners"
          className="font-bold text-sherlockBlue"
        >
          Set up account owner trait now
        </Link>
      </p>
    </div>
  );
};

export default SetupOwner;
