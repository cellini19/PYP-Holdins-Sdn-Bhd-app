import React from 'react';
import { useSettings } from '../../context/SettingsContext';
import { Building2, Phone, User, Mail, MapPin, ShieldCheck, Award, Users } from 'lucide-react';
import { motion } from 'motion/react';

export default function AboutUs() {
  const { companyInfo } = useSettings();

  return (
    <div className="flex flex-col bg-white">
      {/* Hero Section */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gray-900">
          <img 
            src="https://images.unsplash.com/photo-1590069230002-70cc20455052?auto=format&fit=crop&q=80" 
            alt="Construction background" 
            className="w-full h-full object-cover opacity-30"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-gray-900/50 to-gray-900"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block px-4 py-2 rounded-full bg-orange-600/20 text-orange-500 text-xs font-black uppercase tracking-widest mb-6 border border-orange-600/30">
              Our Legacy
            </span>
            <h1 className="text-5xl md:text-7xl font-black text-white mb-8 tracking-tighter">
              Building <span className="text-orange-600">Brunei</span><br />Since 2014
            </h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto font-medium leading-relaxed">
              We are more than just a brick supplier. We are the foundation of your dreams, providing the highest quality materials for a stronger tomorrow.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 -mt-10 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: 'Years Experience', value: '10+' },
              { label: 'Bricks Delivered', value: '5M+' },
              { label: 'Happy Clients', value: '2.5K' },
              { label: 'Projects Served', value: '1.2K' }
            ].map((stat, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white p-8 rounded-[2rem] shadow-xl shadow-gray-100 border border-gray-50 text-center"
              >
                <div className="text-4xl font-black text-gray-900 mb-2">{stat.value}</div>
                <div className="text-[10px] font-black uppercase tracking-widest text-orange-600">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Company Story */}
      <section className="py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-4xl font-black text-gray-900 mb-8 tracking-tight">Our Story</h2>
              <div className="space-y-6 text-gray-500 font-medium leading-relaxed text-lg">
                <p>
                  {companyInfo.name} started with a simple vision: to provide the construction industry in Brunei with materials that exceed international standards while maintaining local accessibility.
                </p>
                <p>
                  Over the past decade, we've evolved from a small local kiln to a state-of-the-art manufacturing facility. Our bricks have been used in everything from landmark government buildings to the cozy family homes that dot our beautiful landscape.
                </p>
                <p>
                  Today, we embrace technology with our digital ordering platform, ensuring that getting the best materials for your project is as simple as a few clicks.
                </p>
              </div>
              
              <div className="mt-12 flex items-center gap-6">
                <div className="flex -space-x-4">
                  {[1, 2, 3, 4].map(i => (
                    <img 
                      key={i}
                      src={`https://i.pravatar.cc/100?img=${i + 10}`} 
                      className="w-12 h-12 rounded-full border-4 border-white shadow-lg"
                      alt="Team member"
                    />
                  ))}
                </div>
                <p className="text-sm font-bold text-gray-900">Trusted by 2,500+ builders</p>
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="absolute -inset-4 bg-orange-600/10 rounded-[3rem] rotate-3"></div>
              <img 
                src="https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&q=80" 
                alt="Our Factory" 
                className="relative rounded-[2.5rem] shadow-2xl z-10 w-full h-[600px] object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute -bottom-10 -left-10 bg-gray-900 text-white p-10 rounded-[2rem] shadow-2xl z-20 max-w-xs hidden md:block">
                <div className="text-orange-500 mb-4">
                  <Award className="w-10 h-10" />
                </div>
                <p className="text-xl font-bold leading-tight">Certified Quality Standards</p>
                <p className="text-gray-400 text-sm mt-2 font-medium">Every brick is tested for 3500 PSI strength.</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-32 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-black text-gray-900 mb-4 tracking-tight">Our Core Values</h2>
            <p className="text-gray-400 font-medium max-w-xl mx-auto">The principles that guide every decision we make and every brick we bake.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { icon: ShieldCheck, title: 'Integrity', desc: 'We believe in honest pricing and reliable delivery schedules. No hidden costs, ever.' },
              { icon: Award, title: 'Quality', desc: 'Every brick that leaves our factory is inspected for strength and consistency.' },
              { icon: Users, title: 'Community', desc: 'We are proud to be a local Bruneian company contributing to our nation\'s growth.' }
            ].map((value, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white p-10 rounded-[2.5rem] shadow-xl shadow-gray-100 border border-gray-50 hover:border-orange-200 transition-all group"
              >
                <div className="w-16 h-16 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-orange-600 group-hover:text-white transition-all duration-500">
                  <value.icon className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-black mb-4 text-gray-900">{value.title}</h3>
                <p className="text-gray-500 font-medium leading-relaxed">{value.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Info */}
      <section className="py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gray-900 rounded-[3rem] overflow-hidden shadow-2xl flex flex-col lg:flex-row relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-orange-600/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
            
            <div className="lg:w-1/2 p-16 lg:p-24 relative">
              <h2 className="text-4xl font-black text-white mb-12 tracking-tight">Visit Our Office</h2>
              <div className="space-y-10">
                <div className="flex items-start">
                  <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center mr-6 flex-shrink-0">
                    <MapPin className="w-6 h-6 text-orange-500" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-orange-500 mb-1">Location</p>
                    <p className="text-gray-300 font-medium leading-relaxed">{companyInfo.address}</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center mr-6 flex-shrink-0">
                    <Phone className="w-6 h-6 text-orange-500" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-orange-500 mb-1">Contact</p>
                    <p className="text-gray-300 font-medium">Office: {companyInfo.factoryOffice}</p>
                    <p className="text-gray-300 font-medium">Mobile: {companyInfo.contactPhone}</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center mr-6 flex-shrink-0">
                    <User className="w-6 h-6 text-orange-500" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-orange-500 mb-1">Manager</p>
                    <p className="text-gray-300 font-medium">{companyInfo.contactPerson}</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="lg:w-1/2 h-[500px] lg:h-auto relative">
              <img 
                src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80" 
                alt="Office Location" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-orange-600/10 mix-blend-overlay"></div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
