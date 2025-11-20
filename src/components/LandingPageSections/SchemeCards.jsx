import { Sprout, Droplets, TrendingUp, Award } from 'lucide-react';

export const SchemeCards = () => {
  const schemes = [
    {
      icon: Sprout,
      title: 'Seed Subsidy Scheme',
      description: 'Financial assistance for purchasing quality seeds'
    },
    {
      icon: Droplets,
      title: 'Irrigation Support',
      description: 'Subsidies for drip and sprinkler irrigation systems'
    },
    {
      icon: TrendingUp,
      title: 'Crop Insurance',
      description: 'Comprehensive insurance coverage for all crops'
    },
    {
      icon: Award,
      title: 'Organic Farming',
      description: 'Incentives for adopting organic farming practices'
    }
  ];

  return (
    <section className="py-12 bg-white border-t border-gray-200">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-8">
          Featured Schemes
        </h2>
        
        <div className="space-y-6 mb-8">
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Rule 56 - Crop Production
            </h3>
            <p className="text-base text-gray-700 leading-relaxed">
              Under this scheme, financial assistance is provided to farmers for adopting improved agricultural practices, 
              including use of quality seeds, balanced fertilizers, and modern farming techniques to enhance crop productivity.
            </p>
          </div>
          
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Rule 57 - Irrigation Development
            </h3>
            <p className="text-base text-gray-700 leading-relaxed">
              This rule focuses on promoting efficient irrigation methods like drip and sprinkler systems. Subsidies are provided 
              to farmers for infrastructure development, water conservation, and sustainable agriculture practices.
            </p>
          </div>
        </div>

        {/* Featured Schemes Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {schemes.map((scheme, index) => {
            const Icon = scheme.icon;
            return (
              <div key={index} className="bg-gray-50 p-6 border border-gray-200 hover:shadow-md transition-shadow">
                <Icon className="w-10 h-10 text-blue-600 mb-4" />
                <h4 className="text-lg font-bold text-gray-900 mb-2">{scheme.title}</h4>
                <p className="text-sm text-gray-600">{scheme.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
