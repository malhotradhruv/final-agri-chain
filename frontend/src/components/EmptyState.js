import React from 'react';
import { FileX, Search, Package, TrendingUp, Users, AlertCircle } from 'lucide-react';

export const EmptyState = ({
  icon: Icon = FileX,
  title,
  description,
  action,
  className = ''
}) => {
  // Handle both component references and JSX elements
  const renderIcon = () => {
    if (React.isValidElement(Icon)) {
      return React.cloneElement(Icon, {
        className: `w-8 h-8 text-gray-400 ${Icon.props.className || ''}`
      });
    }
    const IconComponent = Icon;
    return <IconComponent className="w-8 h-8 text-gray-400" />;
  };

  return (
    <div className={`flex flex-col items-center justify-center py-12 px-4 text-center ${className}`}>
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
        {renderIcon()}
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-500 mb-6 max-w-sm">{description}</p>
      {action && (
        <div className="flex gap-3">
          {action}
        </div>
      )}
    </div>
  );
};

export const EmptyBatches = ({ onCreateBatch }) => (
  <EmptyState
    icon={Package}
    title="No batches found"
    description="Get started by registering your first produce batch on the blockchain."
    action={
      <button onClick={onCreateBatch} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
        Create First Batch
      </button>
    }
  />
);

export const EmptySearch = ({ searchTerm }) => (
  <EmptyState
    icon={Search}
    title="No results found"
    description={`No batches match "${searchTerm}". Try adjusting your search terms.`}
  />
);

export const EmptyAnalytics = () => (
  <EmptyState
    icon={TrendingUp}
    title="No analytics data yet"
    description="Analytics will appear here once you have batches in the system."
  />
);

export const EmptyUsers = () => (
  <EmptyState
    icon={Users}
    title="No users found"
    description="User management features will be available once users are registered."
  />
);

export const EmptyTransactions = () => (
  <EmptyState
    icon={Package}
    title="No transactions yet"
    description="Transaction history will appear here as products move through the supply chain."
  />
);

export const ErrorState = ({ error, onRetry }) => (
  <EmptyState
    icon={AlertCircle}
    title="Something went wrong"
    description={error || "An error occurred while loading data. Please try again."}
    action={
      onRetry && (
        <button onClick={onRetry} className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
          Try Again
        </button>
      )
    }
  />
);