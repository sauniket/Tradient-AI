import React from 'react';

const sizeMap = {
  small: 'h-8 w-8 border-2',
  medium: 'h-12 w-12 border-2',
  large: 'h-16 w-16 border-4',
};

function Loader({ size = 'medium', text = 'Loading...' }) {
  const ringSize = sizeMap[size] || sizeMap.medium;
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div
          className={`inline-block animate-spin rounded-full border-current ${ringSize} border-t-transparent text-indigo-600`}
          role="status"
          aria-label="loading"
        >
          <span className="sr-only">Loading...</span>
        </div>
        {text && (
          <p className="text-sm text-gray-600 dark:text-gray-300">{text}</p>
        )}
      </div>
    </div>
  );
}

export default Loader;