import { GraduationCap, Sprout, MessageSquare, ShoppingCart } from 'lucide-react';

export const ServicesSection = () => {
  const services = [
    {
      icon: GraduationCap,
      title: 'Training Programs',
      description: 'Comprehensive agricultural training for sustainable farming practices',
      color: 'bg-blue-100 text-blue-600'
    },
    {
      icon: Sprout,
      title: 'Demonstration Plots',
      description: 'Field demonstrations of modern farming techniques and crop varieties',
      color: 'bg-green-100 text-green-600'
    },
    {
      icon: MessageSquare,
      title: 'Agricultural Advisory',
      description: 'Expert advice on crop management, soil health, and pest control',
      color: 'bg-purple-100 text-purple-600'
    },
    {
      icon: ShoppingCart,
      title: 'Market Linkage',
      description: 'Direct market access and e-commerce platforms for farm produce',
      color: 'bg-amber-100 text-amber-600'
    }
  ];

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-12">
          Our Services
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <div key={index} className="border border-gray-200 hover:shadow-lg transition-shadow">
                <div className="p-6">
                  <div className={`w-14 h-14 rounded-lg ${service.color} flex items-center justify-center mb-4`}>
                    <Icon className="w-7 h-7" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{service.title}</h3>
                  <p className="text-gray-600 text-sm">
                    {service.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
