
import React from 'react';

interface HomeProps {
  onLaunch: () => void;
  onViewFleet: () => void;
}

const Home: React.FC<HomeProps> = ({ onLaunch, onViewFleet }) => {
  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative h-[80vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://picsum.photos/seed/sky/1920/1080" 
            className="w-full h-full object-cover opacity-20"
            alt="Hero background"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-50 via-slate-50/80 to-transparent"></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 leading-tight mb-6">
              The Future of <span className="text-indigo-600">Last-Mile</span> Logistics.
            </h1>
            <p className="text-lg text-slate-600 mb-8 leading-relaxed">
              Deploying intelligent drones for ultra-fast, autonomous deliveries. 
              Reduce carbon footprint while increasing efficiency by 300%.
            </p>
            <div className="flex gap-4">
              <button 
                onClick={onLaunch}
                className="bg-indigo-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 active:scale-[0.98]"
              >
                Launch Delivery
              </button>
              <button 
                onClick={onViewFleet}
                className="bg-white text-slate-900 border border-slate-200 px-8 py-4 rounded-xl font-bold text-lg hover:bg-slate-50 transition-all active:scale-[0.98]"
              >
                View Fleet
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Why Choose SkyDash?</h2>
          <p className="text-slate-500 max-w-xl mx-auto">We leverage AI to solve complex routing problems and ensure safe, timely delivery every single time.</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          <BenefitCard 
            title="Lightning Fast"
            desc="Skip city traffic. Our drones take the direct path, delivering packages up to 80% faster than ground vehicles."
            icon={<svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
          />
          <BenefitCard 
            title="Eco-Friendly"
            desc="Zero emissions. Our fully electric fleet helps cities breathe easier and companies reach their CSR goals."
            icon={<svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-1.343 3-3s-1.343-3-3-3m0 6c-1.657 0-3-1.343-3-3s1.343-3 3-3" /></svg>}
          />
          <BenefitCard 
            title="AI Routing"
            desc="Our proprietary Dijkstra-based neural network finds the absolute shortest path for maximum efficiency."
            icon={<svg className="w-8 h-8 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-1.447-.894L15 7m0 10V7" /></svg>}
          />
        </div>
      </section>
    </div>
  );
};

const BenefitCard: React.FC<{title: string, desc: string, icon: React.ReactNode}> = ({ title, desc, icon }) => (
  <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
    <div className="w-16 h-16 bg-slate-50 rounded-xl flex items-center justify-center mb-6">
      {icon}
    </div>
    <h3 className="text-xl font-bold mb-3">{title}</h3>
    <p className="text-slate-500 leading-relaxed">{desc}</p>
  </div>
);

export default Home;
