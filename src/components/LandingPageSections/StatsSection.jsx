import { Users, GraduationCap, Building2, MapPin } from 'lucide-react';

export const StatsSection = () => {
  const stats = [
    {
      icon: Users,
      label: 'Active Farmers',
      value: '50,000+',
      color: 'text-blue-600'
    },
    {
      icon: GraduationCap,
      label: 'Training Programs',
      value: '1,200+',
      color: 'text-green-600'
    },
    {
      icon: Building2,
      label: 'FPOs',
      value: '350+',
      color: 'text-amber-600'
    },
    {
      icon: MapPin,
      label: 'Villages Covered',
      value: '2,500+',
      color: 'text-red-600'
    }
  ];

  return (
    <section className="py-16 bg-blue-600 text-white">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
          Our Impact
        </h2>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div 
                key={index} 
                className="text-center p-6 bg-blue-700/30 backdrop-blur-sm border border-blue-400/20 hover:bg-blue-700/40 transition-colors"
              >
                <Icon className="w-12 h-12 mx-auto mb-4 text-white" />
                <div className="text-3xl md:text-4xl font-bold mb-2">
                  {stat.value}
                </div>
                <div className="text-sm md:text-base opacity-90">
                  {stat.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
