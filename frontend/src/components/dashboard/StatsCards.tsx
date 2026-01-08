import { ThumbsUp, Target, TrendingUp, TrendingDown } from 'lucide-react';

interface StatsCardsProps {
  totalProjects: number;
  inProgressProjects: number;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
}

export function StatsCards({
  totalTasks,
  completedTasks,
}: StatsCardsProps) {
  const efficiency = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  
  const stats = [
    {
      label: 'Finished',
      value: completedTasks,
      change: '+8 tasks',
      changeType: 'positive' as const,
      icon: ThumbsUp,
    },
    {
      label: 'Tracked',
      value: `${totalTasks}h`,
      change: '-6 hours',
      changeType: 'negative' as const,
      icon: Target,
    },
    {
      label: 'Efficiency',
      value: `${efficiency}%`,
      change: '+12%',
      changeType: 'positive' as const,
      icon: TrendingUp,
    },
  ];

  return (
    <div 
      className="flex flex-wrap items-center gap-8 py-6 border-b border-gray-200"
      role="region"
      aria-label="Dashboard statistics"
    >
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div 
            key={index} 
            className="flex items-center gap-4"
            role="group"
            aria-label={`${stat.label} statistic`}
          >
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
              <Icon className="w-5 h-5 text-gray-600" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm text-gray-500">{stat.label}</p>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-gray-900">{stat.value}</span>
                <span 
                  className={`text-sm flex items-center gap-1 ${
                    stat.changeType === 'positive' ? 'text-green-500' : 'text-red-500'
                  }`}
                >
                  {stat.changeType === 'positive' ? (
                    <TrendingDown className="w-3 h-3 rotate-180" aria-hidden="true" />
                  ) : (
                    <TrendingUp className="w-3 h-3 rotate-180" aria-hidden="true" />
                  )}
                  {stat.change}
                </span>
              </div>
            </div>
            {index < stats.length - 1 && (
              <div className="h-12 w-px bg-gray-200 ml-4" aria-hidden="true" />
            )}
          </div>
        );
      })}
    </div>
  );
}
