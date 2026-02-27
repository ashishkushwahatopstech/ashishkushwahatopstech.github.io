import { BrowserRouter as Router, Routes, Route, Link, useNavigate, Navigate, useParams } from "react-router-dom";
import React, { useState, useEffect } from "react";
import { User, Plan, Member, Payment, Attendance, DashboardStats, GymSettings, GalleryImage } from "./types";
import { 
  LayoutDashboard, 
  Users, 
  CreditCard, 
  CalendarCheck, 
  IdCard, 
  LogOut, 
  Menu, 
  X, 
  Dumbbell, 
  Calculator, 
  Phone, 
  Info, 
  Image as ImageIcon, 
  ChevronRight,
  TrendingUp,
  UserCheck,
  UserX,
  DollarSign
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line 
} from "recharts";
import { format, addMonths, isAfter, isBefore, addDays } from "date-fns";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

const THEME_COLORS = [
  { name: 'Red', value: '#ef4444', hover: '#dc2626' },
  { name: 'Blue', value: '#3b82f6', hover: '#2563eb' },
  { name: 'Green', value: '#22c55e', hover: '#16a34a' },
  { name: 'Purple', value: '#a855f7', hover: '#9333ea' },
  { name: 'Orange', value: '#f97316', hover: '#ea580c' },
  { name: 'Pink', value: '#ec4899', hover: '#db2777' },
];

// --- Components ---

const Navbar = ({ user, onLogout, settings }: { user: User | null; onLogout: () => void; settings: GymSettings | null }) => {
  const [isOpen, setIsOpen] = useState(false);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
    { name: "Plans", path: "/plans" },
    { name: "Gallery", path: "/gallery" },
    { name: "BMI", path: "/bmi" },
    { name: "Contact", path: "/contact" },
  ];

  return (
    <nav className="bg-black text-white border-b border-red-900/30 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-red-600 p-1.5 rounded-lg">
              <Dumbbell className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tighter uppercase italic">{settings?.name || "Goman's GYM"}</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link key={link.name} to={link.path} className="text-sm font-medium hover:text-red-500 transition-colors uppercase tracking-wider">
                {link.name}
              </Link>
            ))}
            {user ? (
              <div className="flex items-center gap-4">
                <Link to={user.role === 'admin' ? '/admin' : '/member'} className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-full text-sm font-bold transition-all transform hover:scale-105">
                  Dashboard
                </Link>
                <button onClick={onLogout} className="text-gray-400 hover:text-white transition-colors">
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <Link to="/login" className="bg-red-600 hover:bg-red-700 px-6 py-2 rounded-full text-sm font-bold transition-all transform hover:scale-105">
                JOIN NOW
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="p-2 rounded-md hover:bg-red-900/20">
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-zinc-900 border-b border-red-900/30"
          >
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              {navLinks.map((link) => (
                <Link key={link.name} to={link.path} onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium hover:bg-red-900/20">
                  {link.name}
                </Link>
              ))}
              {user ? (
                <>
                  <Link to={user.role === 'admin' ? '/admin' : '/member'} onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-red-500">
                    Dashboard
                  </Link>
                  <button onClick={() => { onLogout(); setIsOpen(false); }} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-gray-400">
                    Logout
                  </button>
                </>
              ) : (
                <Link to="/login" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-red-500">
                  Login
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Footer = ({ settings }: { settings: GymSettings | null }) => (
  <footer className="bg-black text-white py-12 border-t border-red-900/30">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="bg-red-600 p-1.5 rounded-lg">
            <Dumbbell className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tighter uppercase italic">{settings?.name || "Goman's GYM"}</span>
        </div>
        <p className="text-gray-400 text-sm leading-relaxed">
          The ultimate fitness destination. Professional trainers, state-of-the-art equipment, and a community that pushes you to your limits.
        </p>
      </div>
      <div>
        <h3 className="text-red-500 font-bold uppercase tracking-widest text-sm mb-4">Quick Links</h3>
        <ul className="space-y-2 text-gray-400 text-sm">
          <li><Link to="/about" className="hover:text-white">About Us</Link></li>
          <li><Link to="/plans" className="hover:text-white">Membership Plans</Link></li>
          <li><Link to="/gallery" className="hover:text-white">Gallery</Link></li>
          <li><Link to="/bmi" className="hover:text-white">BMI Calculator</Link></li>
        </ul>
      </div>
      <div>
        <h3 className="text-red-500 font-bold uppercase tracking-widest text-sm mb-4">Contact</h3>
        <ul className="space-y-2 text-gray-400 text-sm">
          <li>{settings?.address}</li>
          <li>{settings?.contact}</li>
          <li>{settings?.email}</li>
        </ul>
      </div>
      <div>
        <h3 className="text-red-500 font-bold uppercase tracking-widest text-sm mb-4">Newsletter</h3>
        <div className="flex gap-2">
          <input type="email" placeholder="Email" className="bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2 text-sm w-full focus:outline-none focus:border-red-600" />
          <button className="bg-red-600 px-4 py-2 rounded-lg font-bold text-sm">Join</button>
        </div>
      </div>
    </div>
    <div className="max-w-7xl mx-auto px-4 mt-12 pt-8 border-t border-zinc-900 text-center text-gray-500 text-xs">
      &copy; {new Date().getFullYear()} {settings?.name || "Goman's GYM"} Management System. All rights reserved.
    </div>
  </footer>
);

const WhatsAppButton = ({ settings }: { settings: GymSettings | null }) => (
  <a 
    href={`https://wa.me/${settings?.whatsapp || "911234567890"}`} 
    target="_blank" 
    rel="noopener noreferrer"
    className="fixed bottom-6 right-6 bg-green-500 text-white p-4 rounded-full shadow-2xl hover:bg-green-600 transition-all transform hover:scale-110 z-50 flex items-center justify-center"
  >
    <Phone className="w-6 h-6" />
  </a>
);

// --- Public Pages ---

const Home = () => (
  <div className="bg-black">
    {/* Hero Section */}
    <section className="relative h-[90vh] flex items-center overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img 
          src="https://picsum.photos/seed/gymhero/1920/1080?grayscale" 
          className="w-full h-full object-cover opacity-40" 
          alt="Gym Hero"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent" />
      </div>
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-2xl"
        >
          <h2 className="text-red-600 font-bold uppercase tracking-[0.3em] text-sm mb-4">No Pain, No Gain</h2>
          <h1 className="text-6xl md:text-8xl font-black text-white uppercase italic leading-tight mb-6">
            Build Your <span className="text-red-600">Legacy</span>
          </h1>
          <p className="text-gray-300 text-lg mb-8 leading-relaxed">
            Join the most elite fitness community in the city. Professional equipment, expert trainers, and a results-driven environment.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link to="/plans" className="bg-red-600 hover:bg-red-700 text-white px-8 py-4 rounded-full font-black uppercase tracking-widest transition-all transform hover:scale-105">
              Start Now
            </Link>
            <Link to="/about" className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white px-8 py-4 rounded-full font-black uppercase tracking-widest transition-all">
              Learn More
            </Link>
          </div>
        </motion.div>
      </div>
    </section>

    {/* Features */}
    <section className="py-24 bg-zinc-950">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-12">
        {[
          { icon: <Dumbbell />, title: "Modern Equipment", desc: "Latest machines and free weights for all training styles." },
          { icon: <Users />, title: "Expert Trainers", desc: "Certified professionals to guide your fitness journey." },
          { icon: <CalendarCheck />, title: "Flexible Plans", desc: "Membership options that fit your lifestyle and goals." }
        ].map((feat, i) => (
          <motion.div 
            key={i}
            whileHover={{ y: -10 }}
            className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800 hover:border-red-600/50 transition-all"
          >
            <div className="bg-red-600/10 p-4 rounded-xl w-fit mb-6 text-red-600">
              {feat.icon}
            </div>
            <h3 className="text-xl font-bold text-white mb-4 uppercase tracking-tight">{feat.title}</h3>
            <p className="text-gray-400 leading-relaxed">{feat.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>

    {/* Testimonials */}
    <section className="py-24 bg-black overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 text-center mb-16">
        <h2 className="text-red-600 font-bold uppercase tracking-[0.3em] text-sm mb-4">Success Stories</h2>
        <h1 className="text-4xl font-black text-white uppercase italic">What Our Members Say</h1>
      </div>
      <div className="flex gap-8 px-4 overflow-x-auto pb-8 no-scrollbar">
        {[
          { name: "Rahul Sharma", role: "Member", text: "The trainers here are exceptional. I've seen more progress in 3 months than in years elsewhere." },
          { name: "Priya Singh", role: "Member", text: "Love the atmosphere and the equipment. It's clean, professional, and very motivating." },
          { name: "Amit Patel", role: "Member", text: "Best gym in the city! The community is supportive and the plans are very affordable." }
        ].map((t, i) => (
          <div key={i} className="min-w-[300px] bg-zinc-900 p-8 rounded-2xl border border-zinc-800">
            <p className="text-gray-400 italic mb-6">"{t.text}"</p>
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center font-bold">{t.name.charAt(0)}</div>
              <div className="text-left">
                <h4 className="text-white font-bold text-sm">{t.name}</h4>
                <p className="text-gray-500 text-xs">{t.role}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>

    {/* Call to Action */}
    <section className="py-24 bg-red-600">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <h1 className="text-5xl font-black text-white uppercase italic mb-8">Ready to transform your life?</h1>
        <Link to="/login" className="bg-black text-white px-12 py-4 rounded-full font-black uppercase tracking-widest hover:bg-zinc-900 transition-all inline-block">
          Join Goman's GYM Today
        </Link>
      </div>
    </section>
  </div>
);

const About = () => (
  <div className="bg-black min-h-screen py-24">
    <div className="max-w-7xl mx-auto px-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          className="relative"
        >
          <img 
            src="https://picsum.photos/seed/gymabout/800/1000?grayscale" 
            className="rounded-3xl shadow-2xl border-4 border-red-600/20" 
            alt="About Gym"
            referrerPolicy="no-referrer"
          />
          <div className="absolute -bottom-8 -right-8 bg-red-600 p-8 rounded-2xl hidden md:block">
            <span className="text-4xl font-black text-white block">10+</span>
            <span className="text-white/80 text-xs uppercase font-bold tracking-widest">Years of Excellence</span>
          </div>
        </motion.div>
        <div className="space-y-8">
          <h2 className="text-red-600 font-bold uppercase tracking-[0.3em] text-sm">Our Story</h2>
          <h1 className="text-5xl font-black text-white uppercase italic leading-tight">
            More Than Just A <span className="text-red-600">Gym</span>
          </h1>
          <p className="text-gray-400 leading-relaxed text-lg">
            Founded in 2014, Goman's GYM started with a simple mission: to provide a space where anyone, regardless of their fitness level, could feel empowered to reach their goals.
          </p>
          <p className="text-gray-400 leading-relaxed">
            We believe that fitness is a lifestyle, not a destination. Our facility is designed to inspire, our trainers are here to motivate, and our community is here to support you every step of the way.
          </p>
          <div className="grid grid-cols-2 gap-8 pt-8">
            <div>
              <h4 className="text-white font-bold text-lg mb-2">Our Mission</h4>
              <p className="text-gray-500 text-sm">To transform lives through fitness and community support.</p>
            </div>
            <div>
              <h4 className="text-white font-bold text-lg mb-2">Our Vision</h4>
              <p className="text-gray-500 text-sm">To be the most trusted fitness destination in the region.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const Plans = () => {
  const [plans, setPlans] = useState<Plan[]>([]);
  
  useEffect(() => {
    fetch('/api/public/plans').then(res => res.json()).then(setPlans);
  }, []);

  return (
    <div className="bg-black min-h-screen py-24">
      <div className="max-w-7xl mx-auto px-4 text-center mb-16">
        <h2 className="text-red-600 font-bold uppercase tracking-[0.3em] text-sm mb-4">Pricing</h2>
        <h1 className="text-5xl font-black text-white uppercase italic">Membership Plans</h1>
      </div>
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((plan) => (
          <motion.div 
            key={plan.id}
            whileHover={{ scale: 1.02 }}
            className="bg-zinc-900 border border-zinc-800 rounded-3xl p-10 flex flex-col hover:border-red-600 transition-all"
          >
            <h3 className="text-2xl font-black text-white uppercase mb-2">{plan.name}</h3>
            <p className="text-gray-500 text-sm mb-8">{plan.description}</p>
            <div className="flex items-baseline gap-1 mb-8">
              <span className="text-4xl font-black text-red-600">₹{plan.price}</span>
              <span className="text-gray-500 text-sm">/ {plan.duration_months} month{plan.duration_months > 1 ? 's' : ''}</span>
            </div>
            <ul className="space-y-4 mb-10 flex-grow">
              {["Full Gym Access", "Locker Room", "Free Consultation", "Mobile App Access"].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-gray-300 text-sm">
                  <ChevronRight className="w-4 h-4 text-red-600" />
                  {item}
                </li>
              ))}
            </ul>
            <Link to="/login" className="w-full bg-red-600 hover:bg-red-700 text-white py-4 rounded-xl font-bold uppercase tracking-widest text-center transition-all">
              Choose Plan
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

const Gallery = () => {
  const [images, setImages] = useState<GalleryImage[]>([]);

  useEffect(() => {
    fetch('/api/public/gallery').then(res => res.json()).then(setImages);
  }, []);

  return (
    <div className="bg-black min-h-screen py-24">
      <div className="max-w-7xl mx-auto px-4 text-center mb-16">
        <h2 className="text-red-600 font-bold uppercase tracking-[0.3em] text-sm mb-4">Visuals</h2>
        <h1 className="text-5xl font-black text-white uppercase italic">Our Facility</h1>
      </div>
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {images.length > 0 ? images.map((img) => (
          <motion.div 
            key={img.id}
            whileHover={{ scale: 0.98 }}
            className="relative aspect-square overflow-hidden rounded-2xl group border border-zinc-800"
          >
            <img 
              src={img.url} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
              alt={img.caption}
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
              <p className="text-white text-sm font-bold uppercase tracking-widest">{img.caption}</p>
            </div>
          </motion.div>
        )) : (
          [1, 2, 3, 4, 5, 6].map((i) => (
            <motion.div 
              key={i}
              whileHover={{ scale: 0.98 }}
              className="relative aspect-square overflow-hidden rounded-2xl group bg-zinc-900 animate-pulse"
            />
          ))
        )}
      </div>
    </div>
  );
};

const BMICalculator = () => {
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [bmi, setBmi] = useState<number | null>(null);

  const calculate = () => {
    if (weight && height) {
      const h = parseFloat(height) / 100;
      const w = parseFloat(weight);
      setBmi(parseFloat((w / (h * h)).toFixed(1)));
    }
  };

  const getStatus = (val: number) => {
    if (val < 18.5) return { label: "Underweight", color: "text-blue-400" };
    if (val < 25) return { label: "Normal", color: "text-green-400" };
    if (val < 30) return { label: "Overweight", color: "text-yellow-400" };
    return { label: "Obese", color: "text-red-400" };
  };

  return (
    <div className="bg-black min-h-screen py-24">
      <div className="max-w-3xl mx-auto px-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-12">
          <div className="flex items-center gap-4 mb-8">
            <div className="bg-red-600 p-3 rounded-xl">
              <Calculator className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-black text-white uppercase italic">BMI Calculator</h1>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <div className="space-y-2">
              <label className="text-gray-400 text-xs uppercase font-bold tracking-widest">Weight (kg)</label>
              <input 
                type="number" 
                value={weight} 
                onChange={(e) => setWeight(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-4 text-white focus:outline-none focus:border-red-600" 
                placeholder="e.g. 75"
              />
            </div>
            <div className="space-y-2">
              <label className="text-gray-400 text-xs uppercase font-bold tracking-widest">Height (cm)</label>
              <input 
                type="number" 
                value={height} 
                onChange={(e) => setHeight(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-4 text-white focus:outline-none focus:border-red-600" 
                placeholder="e.g. 180"
              />
            </div>
          </div>
          <button 
            onClick={calculate}
            className="w-full bg-red-600 hover:bg-red-700 text-white py-4 rounded-xl font-bold uppercase tracking-widest transition-all mb-12"
          >
            Calculate BMI
          </button>

          {bmi && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center p-8 bg-zinc-950 rounded-2xl border border-red-900/20"
            >
              <p className="text-gray-500 text-sm uppercase font-bold tracking-widest mb-2">Your BMI is</p>
              <h2 className="text-6xl font-black text-white mb-4">{bmi}</h2>
              <p className={`text-xl font-bold uppercase ${getStatus(bmi).color}`}>
                {getStatus(bmi).label}
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

const Contact = () => (
  <div className="bg-black min-h-screen py-24">
    <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-16">
      <div className="space-y-8">
        <h2 className="text-red-600 font-bold uppercase tracking-[0.3em] text-sm">Get In Touch</h2>
        <h1 className="text-5xl font-black text-white uppercase italic leading-tight">
          Ready to Start Your <span className="text-red-600">Journey?</span>
        </h1>
        <p className="text-gray-400 leading-relaxed">
          Have questions about our plans or facilities? Our team is here to help you choose the right path for your fitness goals.
        </p>
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="bg-zinc-900 p-4 rounded-xl text-red-600">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <p className="text-white font-bold">Call Us</p>
              <p className="text-gray-500">+1 234 567 890</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-zinc-900 p-4 rounded-xl text-red-600">
              <Info className="w-6 h-6" />
            </div>
            <div>
              <p className="text-white font-bold">Visit Us</p>
              <p className="text-gray-500">123 Fitness Street, Gym City</p>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-zinc-900 p-10 rounded-3xl border border-zinc-800">
        <form className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-gray-400 text-xs uppercase font-bold tracking-widest">Name</label>
              <input className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-600" />
            </div>
            <div className="space-y-2">
              <label className="text-gray-400 text-xs uppercase font-bold tracking-widest">Email</label>
              <input className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-600" />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-gray-400 text-xs uppercase font-bold tracking-widest">Subject</label>
            <input className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-600" />
          </div>
          <div className="space-y-2">
            <label className="text-gray-400 text-xs uppercase font-bold tracking-widest">Message</label>
            <textarea rows={4} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-600" />
          </div>
          <button className="w-full bg-red-600 hover:bg-red-700 text-white py-4 rounded-xl font-bold uppercase tracking-widest transition-all">
            Send Message
          </button>
        </form>
      </div>
    </div>
  </div>
);

// --- Auth ---

const Login = ({ onLogin }: { onLogin: (user: User, token: string) => void }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (res.ok) {
      onLogin(data.user, data.token);
      navigate(data.user.role === 'admin' ? '/admin' : '/member');
    } else {
      setError(data.error);
    }
  };

  return (
    <div className="bg-black min-h-[80vh] flex items-center justify-center px-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-zinc-900 p-10 rounded-3xl border border-zinc-800 w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="bg-red-600 p-3 rounded-xl w-fit mx-auto mb-4">
            <Dumbbell className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-black text-white uppercase italic">Welcome Back</h1>
          <p className="text-gray-500 text-sm">Login to your account</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && <p className="text-red-500 text-sm text-center bg-red-500/10 py-2 rounded-lg">{error}</p>}
          <div className="space-y-2">
            <label className="text-gray-400 text-xs uppercase font-bold tracking-widest">Username</label>
            <input 
              value={username} 
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-600" 
            />
          </div>
          <div className="space-y-2">
            <label className="text-gray-400 text-xs uppercase font-bold tracking-widest">Password</label>
            <input 
              type="password"
              value={password} 
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-600" 
            />
          </div>
          <button className="w-full bg-red-600 hover:bg-red-700 text-white py-4 rounded-xl font-bold uppercase tracking-widest transition-all">
            Login
          </button>
        </form>
      </motion.div>
    </div>
  );
};

// --- Admin Dashboard ---

const AdminDashboard = ({ token, gymSettings, onUpdateSettings }: { token: string; gymSettings: GymSettings | null; onUpdateSettings: () => void }) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'members' | 'plans' | 'gallery' | 'attendance' | 'settings'>('dashboard');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [expiringSoon, setExpiringSoon] = useState<Member[]>([]);
  const [showAddMember, setShowAddMember] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [showAddPlan, setShowAddPlan] = useState(false);
  const [showAddGallery, setShowAddGallery] = useState(false);
  
  const [newPlan, setNewPlan] = useState({ name: "", price: "", duration_months: "1", description: "" });
  const [newGallery, setNewGallery] = useState({ url: "", caption: "" });
  const [editSettings, setEditSettings] = useState<GymSettings | null>(gymSettings);
  
  const [newPayment, setNewPayment] = useState({ member_id: "", amount: "", date: format(new Date(), 'yyyy-MM-dd'), status: "paid" });
  const [newMember, setNewMember] = useState({
    full_name: "", phone: "", email: "", address: "", photo_url: "", plan_id: "", start_date: format(new Date(), 'yyyy-MM-dd'), username: "", password: ""
  });

  useEffect(() => {
    fetchStats();
    fetchMembers();
    fetchPlans();
    fetchGallery();
    setEditSettings(gymSettings);
  }, [gymSettings]);

  const fetchAttendance = () => {
    fetch('/api/admin/attendance', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.ok ? res.json() : [])
      .then(setAttendance)
      .catch(() => setAttendance([]));
  };

  const fetchStats = () => {
    fetch('/api/admin/stats', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.ok ? res.json() : null)
      .then(data => data && setStats(data))
      .catch(() => {});
    
    fetch('/api/admin/payments', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.ok ? res.json() : [])
      .then(setPayments)
      .catch(() => setPayments([]));
    
    fetchAttendance();
    
    fetch('/api/admin/expiring-soon', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.ok ? res.json() : [])
      .then(setExpiringSoon)
      .catch(() => setExpiringSoon([]));
  };

  const fetchGallery = () => {
    fetch('/api/public/gallery').then(res => res.json()).then(setGallery);
  };

  const fetchMembers = () => {
    fetch('/api/admin/members', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json()).then(setMembers);
  };

  const fetchPlans = () => {
    fetch('/api/admin/plans', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json()).then(setPlans);
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/members', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(newMember)
    });
    if (res.ok) {
      setShowAddMember(false);
      fetchMembers();
      fetchStats();
      setNewMember({
        full_name: "", phone: "", email: "", address: "", photo_url: "", plan_id: "", start_date: format(new Date(), 'yyyy-MM-dd'), username: "", password: ""
      });
    }
  };

  const sendWhatsApp = (phone: string, name: string) => {
    const msg = `Hi ${name}, your Goman's GYM membership has expired. Please renew to continue your training!`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  if (!stats) return <div className="p-8 text-white">Loading...</div>;

  return (
    <div className="p-8 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-white uppercase italic">Admin Dashboard</h1>
          <p className="text-gray-500 text-sm uppercase tracking-widest font-bold">{gymSettings?.name}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={() => setShowAddMember(true)}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-bold uppercase tracking-widest text-sm"
          >
            Add Member
          </button>
          <button 
            onClick={() => setShowAddPayment(true)}
            className="bg-zinc-800 hover:bg-zinc-700 text-white px-6 py-2 rounded-lg font-bold uppercase tracking-widest text-sm"
          >
            Record Payment
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-zinc-800 pb-4">
        {[
          { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
          { id: 'members', label: 'Members', icon: <Users className="w-4 h-4" /> },
          { id: 'plans', label: 'Plans', icon: <CreditCard className="w-4 h-4" /> },
          { id: 'gallery', label: 'Gallery', icon: <ImageIcon className="w-4 h-4" /> },
          { id: 'attendance', label: 'Attendance', icon: <CalendarCheck className="w-4 h-4" /> },
          { id: 'settings', label: 'Settings', icon: <Phone className="w-4 h-4" /> },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold uppercase tracking-widest text-xs transition-all ${activeTab === tab.id ? 'bg-red-600 text-white' : 'bg-zinc-900 text-gray-500 hover:text-white'}`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'dashboard' && (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {[
              { label: "Total Members", value: stats.totalMembers, icon: <Users />, color: "text-blue-500" },
              { label: "Active Members", value: stats.activeMembers, icon: <UserCheck />, color: "text-green-500" },
              { label: "Expired Members", value: stats.expiredMembers, icon: <UserX />, color: "text-red-500" },
              { label: "Today Attendance", value: stats.todayAttendance, icon: <CalendarCheck />, color: "text-orange-500" },
              { label: "Total Revenue", value: `₹${stats.totalRevenue}`, icon: <DollarSign />, color: "text-emerald-500" }
            ].map((stat, i) => (
              <div key={i} className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-3 rounded-xl bg-zinc-950 ${stat.color}`}>
                    {stat.icon}
                  </div>
                </div>
                <p className="text-gray-500 text-xs uppercase font-bold tracking-widest mb-1">{stat.label}</p>
                <h3 className="text-2xl font-black text-white">{stat.value}</h3>
              </div>
            ))}
          </div>

          {/* Alerts */}
          {expiringSoon.length > 0 && (
            <div className="bg-red-600/10 border border-red-600/50 p-6 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="bg-red-600 p-2 rounded-lg">
                  <UserX className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="text-white font-bold text-sm uppercase tracking-widest">Expiring Soon</h4>
                  <p className="text-red-500 text-xs">{expiringSoon.length} members expiring in the next 3 days.</p>
                </div>
              </div>
              <div className="flex -space-x-2">
                {expiringSoon.slice(0, 5).map(m => (
                  <div key={m.id} className="w-8 h-8 rounded-full bg-zinc-800 border-2 border-black flex items-center justify-center text-[10px] font-bold" title={m.full_name}>
                    {m.full_name.charAt(0)}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800 h-[400px]">
              <h3 className="text-white font-bold uppercase tracking-widest text-sm mb-8">Monthly Revenue</h3>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="month" stroke="#71717a" fontSize={12} />
                  <YAxis stroke="#71717a" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px' }}
                    itemStyle={{ color: '#ef4444' }}
                  />
                  <Bar dataKey="total" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800">
              <h3 className="text-white font-bold uppercase tracking-widest text-sm mb-8">Recent Payments</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-zinc-950 text-gray-500 text-[10px] uppercase tracking-widest font-bold">
                      <th className="px-6 py-4">Member</th>
                      <th className="px-6 py-4">Amount</th>
                      <th className="px-6 py-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800">
                    {payments.slice(0, 10).map(p => (
                      <tr key={p.id}>
                        <td className="px-6 py-4 text-white font-medium text-sm">{p.member_name}</td>
                        <td className="px-6 py-4 text-red-500 font-bold text-sm">₹{p.amount}</td>
                        <td className="px-6 py-4">
                          <button 
                            onClick={() => {
                              const doc = new jsPDF();
                              doc.setFillColor(0, 0, 0);
                              doc.rect(0, 0, 210, 40, 'F');
                              doc.setTextColor(255, 255, 255);
                              doc.setFontSize(24);
                              doc.text(gymSettings?.name || "GOMAN'S GYM", 105, 25, { align: 'center' });
                              
                              doc.setTextColor(0, 0, 0);
                              doc.setFontSize(12);
                              doc.text("PAYMENT RECEIPT", 105, 50, { align: 'center' });
                              doc.line(20, 55, 190, 55);
                              
                              doc.text(`Receipt ID: #PAY-${p.id}`, 20, 70);
                              doc.text(`Date: ${p.date}`, 150, 70);
                              
                              doc.text(`Member Name: ${p.member_name}`, 20, 90);
                              doc.text(`Phone: ${members.find(m => m.full_name === p.member_name)?.phone || 'N/A'}`, 20, 100);
                              
                              doc.setFillColor(245, 245, 245);
                              doc.rect(20, 115, 170, 40, 'F');
                              doc.text("Description", 30, 125);
                              doc.text("Amount", 160, 125);
                              doc.line(20, 130, 190, 130);
                              
                              doc.text("Gym Membership Fees", 30, 145);
                              doc.setFontSize(14);
                              doc.text(`INR ${p.amount}.00`, 155, 145);
                              
                              doc.setFontSize(10);
                              doc.text("Terms & Conditions:", 20, 170);
                              doc.text("1. Fees once paid are non-refundable.", 20, 175);
                              doc.text("2. Membership is non-transferable.", 20, 180);
                              
                              doc.text("Authorized Signatory", 150, 220);
                              doc.line(140, 215, 190, 215);
                              
                              const fileName = `Receipt_${(p.member_name || "Member").replace(/\s+/g, '_')}_${new Date().getTime()}.pdf`;
                              doc.save(fileName);
                            }}
                            className="text-xs text-gray-500 hover:text-red-500 underline"
                          >
                            Receipt
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === 'members' && (
        <div className="space-y-8">
          {/* Member Management Table */}
          <div className="bg-zinc-900 rounded-3xl border border-zinc-800 overflow-hidden">
            <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
              <h3 className="text-white font-bold uppercase tracking-widest text-sm">Member Management</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-zinc-950 text-gray-500 text-[10px] uppercase tracking-widest font-bold">
                    <th className="px-6 py-4">Member</th>
                    <th className="px-6 py-4">Plan</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Expiry</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {members.map(m => (
                    <tr key={m.id}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-red-600/20 flex items-center justify-center text-red-600 font-bold">
                            {m.full_name.charAt(0)}
                          </div>
                          <div>
                            <p className="text-white font-medium text-sm">{m.full_name}</p>
                            <p className="text-gray-500 text-xs">{m.phone}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-400 text-sm">{m.plan_name}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${isAfter(new Date(m.expiry_date), new Date()) ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                          {isAfter(new Date(m.expiry_date), new Date()) ? 'Active' : 'Expired'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-400 text-sm">{m.expiry_date}</td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button onClick={() => setEditingMember(m)} className="p-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-gray-400 hover:text-white transition-all">
                            <Users className="w-4 h-4" />
                          </button>
                          <Link to={`/admin/id-card/${m.id}`} className="p-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-gray-400 hover:text-white transition-all">
                            <IdCard className="w-4 h-4" />
                          </Link>
                          <button 
                            onClick={() => {
                              setNewPayment({ ...newPayment, member_id: m.id.toString(), amount: plans.find(p => p.id === m.plan_id)?.price.toString() || "" });
                              setShowAddPayment(true);
                            }}
                            className="p-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-gray-400 hover:text-white transition-all"
                            title="Record Payment"
                          >
                            <CreditCard className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={async () => {
                              if (confirm("Mark attendance for this member?")) {
                                const res = await fetch('/api/admin/mark-attendance', {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                                  body: JSON.stringify({ member_id: m.id, status: 'present' })
                                });
                                if (res.ok) fetchStats();
                              }
                            }}
                            className="p-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-gray-400 hover:text-white transition-all"
                          >
                            <CalendarCheck className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'plans' && (
        <div className="space-y-8">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black text-white uppercase italic">Membership Plans</h2>
            <button 
              onClick={() => setShowAddPlan(true)}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-bold uppercase tracking-widest text-sm"
            >
              Add New Plan
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map(p => (
              <div key={p.id} className="bg-zinc-900 p-8 rounded-3xl border border-zinc-800 relative group">
                <button 
                  onClick={async () => {
                    if (confirm("Delete this plan?")) {
                      const res = await fetch(`/api/admin/plans/${p.id}`, {
                        method: 'DELETE',
                        headers: { Authorization: `Bearer ${token}` }
                      });
                      if (res.ok) fetchPlans();
                    }
                  }}
                  className="absolute top-4 right-4 p-2 bg-red-600/10 text-red-600 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
                <h3 className="text-xl font-black text-white uppercase italic mb-2">{p.name}</h3>
                <p className="text-4xl font-black text-red-600 mb-4">₹{p.price}</p>
                <p className="text-gray-500 text-sm mb-6 uppercase font-bold tracking-widest">{p.duration_months} Month(s)</p>
                <p className="text-gray-400 text-sm leading-relaxed">{p.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'gallery' && (
        <div className="space-y-8">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black text-white uppercase italic">Gym Gallery</h2>
            <button 
              onClick={() => setShowAddGallery(true)}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-bold uppercase tracking-widest text-sm"
            >
              Add Image
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {gallery.map(img => (
              <div key={img.id} className="relative group aspect-square rounded-2xl overflow-hidden border border-zinc-800">
                <img src={img.url} className="w-full h-full object-cover" alt={img.caption} referrerPolicy="no-referrer" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center p-4">
                  <div className="text-center">
                    <p className="text-white text-xs font-bold mb-4">{img.caption}</p>
                    <button 
                      onClick={async () => {
                        if (confirm("Delete this image?")) {
                          const res = await fetch(`/api/admin/gallery/${img.id}`, {
                            method: 'DELETE',
                            headers: { Authorization: `Bearer ${token}` }
                          });
                          if (res.ok) fetchGallery();
                        }
                      }}
                      className="bg-red-600 text-white p-2 rounded-lg"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'attendance' && (
        <div className="bg-zinc-900 rounded-3xl border border-zinc-800 overflow-hidden">
          <div className="p-6 border-b border-zinc-800">
            <h3 className="text-white font-bold uppercase tracking-widest text-sm">Attendance Logs</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-zinc-950 text-gray-500 text-[10px] uppercase tracking-widest font-bold">
                  <th className="px-6 py-4">Member</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Time</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Verification</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {attendance.map(a => (
                  <tr key={a.id}>
                    <td className="px-6 py-4 text-white font-medium text-sm">{a.member_name}</td>
                    <td className="px-6 py-4 text-gray-400 text-sm">{a.date}</td>
                    <td className="px-6 py-4 text-gray-400 text-sm">{a.time}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-red-600/10 text-red-600 rounded-full text-[10px] font-bold uppercase">{a.status}</span>
                    </td>
                    <td className="px-6 py-4">
                      {a.verified ? (
                        <span className="flex items-center gap-1 text-green-500 text-[10px] font-bold uppercase">
                          <UserCheck className="w-3 h-3" /> Verified
                        </span>
                      ) : (
                        <button 
                          onClick={async () => {
                            const res = await fetch(`/api/admin/attendance/verify/${a.id}`, {
                              method: 'PUT',
                              headers: { Authorization: `Bearer ${token}` }
                            });
                            if (res.ok) fetchStats();
                          }}
                          className="text-orange-500 hover:text-orange-400 text-[10px] font-bold uppercase underline"
                        >
                          Verify Now
                        </button>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <button 
                        onClick={async () => {
                          if (confirm("Delete this check-in?")) {
                            const res = await fetch(`/api/admin/attendance/${a.id}`, {
                              method: 'DELETE',
                              headers: { Authorization: `Bearer ${token}` }
                            });
                            if (res.ok) fetchStats();
                          }
                        }}
                        className="text-gray-500 hover:text-red-500"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="max-w-2xl bg-zinc-900 p-8 rounded-3xl border border-zinc-800">
          <h2 className="text-2xl font-black text-white uppercase italic mb-8">Gym Settings</h2>
          <form onSubmit={async (e) => {
            e.preventDefault();
            const res = await fetch('/api/admin/settings', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
              body: JSON.stringify(editSettings)
            });
            if (res.ok) {
              alert("Settings updated!");
              onUpdateSettings();
            }
          }} className="space-y-6">
            <div className="space-y-2">
              <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Gym Name</label>
              <input required value={editSettings?.name} onChange={e => setEditSettings({...editSettings!, name: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Contact Number</label>
                <input required value={editSettings?.contact} onChange={e => setEditSettings({...editSettings!, contact: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white" />
              </div>
              <div className="space-y-2">
                <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">WhatsApp Number</label>
                <input required value={editSettings?.whatsapp} onChange={e => setEditSettings({...editSettings!, whatsapp: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Email Address</label>
              <input required type="email" value={editSettings?.email} onChange={e => setEditSettings({...editSettings!, email: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white" />
            </div>
            <div className="space-y-2">
              <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Address</label>
              <textarea required value={editSettings?.address} onChange={e => setEditSettings({...editSettings!, address: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white h-24" />
            </div>
            <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white py-4 rounded-xl font-bold uppercase tracking-widest">
              Save Settings
            </button>
          </form>
        </div>
      )}

      {/* Modals */}
      {/* Add Member Modal */}
      <AnimatePresence>
        {showAddMember && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-black text-white uppercase italic">Add New Member</h2>
                <button onClick={() => setShowAddMember(false)} className="text-gray-500 hover:text-white"><X /></button>
              </div>
              <form onSubmit={handleAddMember} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Full Name</label>
                  <input required value={newMember.full_name} onChange={e => setNewMember({...newMember, full_name: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" />
                </div>
                <div className="space-y-2">
                  <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Phone</label>
                  <input required value={newMember.phone} onChange={e => setNewMember({...newMember, phone: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" />
                </div>
                <div className="space-y-2">
                  <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Email</label>
                  <input required type="email" value={newMember.email} onChange={e => setNewMember({...newMember, email: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" />
                </div>
                <div className="space-y-2">
                  <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Photo URL</label>
                  <input value={newMember.photo_url} onChange={e => setNewMember({...newMember, photo_url: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" placeholder="https://example.com/photo.jpg" />
                </div>
                <div className="space-y-2">
                  <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Plan</label>
                  <select required value={newMember.plan_id} onChange={e => setNewMember({...newMember, plan_id: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white">
                    <option value="">Select Plan</option>
                    {plans.map(p => <option key={p.id} value={p.id}>{p.name} (₹{p.price})</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Start Date</label>
                  <input required type="date" value={newMember.start_date} onChange={e => setNewMember({...newMember, start_date: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" />
                </div>
                <div className="space-y-2">
                  <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Username</label>
                  <input required value={newMember.username} onChange={e => setNewMember({...newMember, username: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" />
                </div>
                <div className="space-y-2">
                  <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Password</label>
                  <input required type="password" value={newMember.password} onChange={e => setNewMember({...newMember, password: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" />
                </div>
                <div className="space-y-2">
                  <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Weight (kg)</label>
                  <input type="number" step="0.1" value={newMember.weight || ''} onChange={e => setNewMember({...newMember, weight: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" />
                </div>
                <div className="space-y-2">
                  <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Height (cm)</label>
                  <input type="number" step="0.1" value={newMember.height || ''} onChange={e => setNewMember({...newMember, height: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" />
                </div>
                <div className="space-y-2">
                  <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Initial Payment (₹)</label>
                  <input type="number" value={newMember.payment_amount || ''} onChange={e => setNewMember({...newMember, payment_amount: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" placeholder="Leave blank for plan price" />
                </div>
                <div className="space-y-2">
                  <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Payment Status</label>
                  <select value={newMember.payment_status || 'paid'} onChange={e => setNewMember({...newMember, payment_status: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white">
                    <option value="paid">Paid</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>
                <div className="md:col-span-2 pt-4">
                  <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white py-4 rounded-xl font-bold uppercase tracking-widest">
                    Create Member & Record Payment
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>


      {/* Add Plan Modal */}
      <AnimatePresence>
        {showAddPlan && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 w-full max-w-md"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-black text-white uppercase italic">Add New Plan</h2>
                <button onClick={() => setShowAddPlan(false)} className="text-gray-500 hover:text-white"><X /></button>
              </div>
              <form onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch('/api/admin/plans', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                  body: JSON.stringify(newPlan)
                });
                if (res.ok) {
                  setShowAddPlan(false);
                  fetchPlans();
                  setNewPlan({ name: "", price: "", duration_months: "1", description: "" });
                }
              }} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Plan Name</label>
                  <input required value={newPlan.name} onChange={e => setNewPlan({...newPlan, name: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Price (₹)</label>
                    <input required type="number" value={newPlan.price} onChange={e => setNewPlan({...newPlan, price: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Months</label>
                    <input required type="number" value={newPlan.duration_months} onChange={e => setNewPlan({...newPlan, duration_months: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Description</label>
                  <textarea required value={newPlan.description} onChange={e => setNewPlan({...newPlan, description: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white h-24" />
                </div>
                <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white py-4 rounded-xl font-bold uppercase tracking-widest">
                  Create Plan
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Gallery Modal */}
      <AnimatePresence>
        {showAddGallery && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 w-full max-w-md"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-black text-white uppercase italic">Add Gallery Image</h2>
                <button onClick={() => setShowAddGallery(false)} className="text-gray-500 hover:text-white"><X /></button>
              </div>
              <form onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch('/api/admin/gallery', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                  body: JSON.stringify(newGallery)
                });
                if (res.ok) {
                  setShowAddGallery(false);
                  fetchGallery();
                  setNewGallery({ url: "", caption: "" });
                }
              }} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Image URL</label>
                  <input required value={newGallery.url} onChange={e => setNewGallery({...newGallery, url: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" />
                </div>
                <div className="space-y-2">
                  <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Caption</label>
                  <input required value={newGallery.caption} onChange={e => setNewGallery({...newGallery, caption: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" />
                </div>
                <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white py-4 rounded-xl font-bold uppercase tracking-widest">
                  Add Image
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showAddPayment && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 w-full max-w-md"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-black text-white uppercase italic">Record Payment</h2>
                <button onClick={() => setShowAddPayment(false)} className="text-gray-500 hover:text-white"><X /></button>
              </div>
              <form onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch('/api/admin/payments', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                  body: JSON.stringify(newPayment)
                });
                if (res.ok) {
                  setShowAddPayment(false);
                  fetchStats();
                  setNewPayment({ member_id: "", amount: "", date: format(new Date(), 'yyyy-MM-dd'), status: "paid" });
                }
              }} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Member</label>
                  <select required value={newPayment.member_id} onChange={e => setNewPayment({...newPayment, member_id: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white">
                    <option value="">Select Member</option>
                    {members.map(m => <option key={m.id} value={m.id}>{m.full_name}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Amount (₹)</label>
                  <input required type="number" value={newPayment.amount} onChange={e => setNewPayment({...newPayment, amount: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" />
                </div>
                <div className="space-y-2">
                  <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Date</label>
                  <input required type="date" value={newPayment.date} onChange={e => setNewPayment({...newPayment, date: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" />
                </div>
                <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white py-4 rounded-xl font-bold uppercase tracking-widest">
                  Record Payment
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Member Modal */}
      <AnimatePresence>
        {editingMember && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-black text-white uppercase italic">Edit Member</h2>
                <button onClick={() => setEditingMember(null)} className="text-gray-500 hover:text-white"><X /></button>
              </div>
              <form onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch(`/api/admin/members/${editingMember.id}`, {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                  body: JSON.stringify(editingMember)
                });
                if (res.ok) {
                  setEditingMember(null);
                  fetchMembers();
                  fetchStats();
                }
              }} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Full Name</label>
                  <input required value={editingMember.full_name} onChange={e => setEditingMember({...editingMember, full_name: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" />
                </div>
                <div className="space-y-2">
                  <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Phone</label>
                  <input required value={editingMember.phone} onChange={e => setEditingMember({...editingMember, phone: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" />
                </div>
                <div className="space-y-2">
                  <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Email</label>
                  <input required type="email" value={editingMember.email} onChange={e => setEditingMember({...editingMember, email: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" />
                </div>
                <div className="space-y-2">
                  <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Photo URL</label>
                  <input value={editingMember.photo_url} onChange={e => setEditingMember({...editingMember, photo_url: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" />
                </div>
                <div className="space-y-2">
                  <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Expiry Date</label>
                  <input required type="date" value={editingMember.expiry_date} onChange={e => setEditingMember({...editingMember, expiry_date: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" />
                </div>
                <div className="md:col-span-2 pt-4">
                  <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white py-4 rounded-xl font-bold uppercase tracking-widest">
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const IDCard = ({ token, memberId }: { token: string; memberId?: string }) => {
  const [member, setMember] = useState<Member | null>(null);

  useEffect(() => {
    if (memberId) {
      fetch('/api/admin/members', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => res.ok ? res.json() : [])
        .then((members: Member[]) => {
          const m = members.find(x => x.id === parseInt(memberId));
          if (m) setMember(m);
        })
        .catch(err => console.error("ID Card admin fetch error:", err));
    } else {
      fetch('/api/member/profile', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (data) setMember(data);
        })
        .catch(err => console.error("ID Card member fetch error:", err));
    }
  }, [memberId]);

  const downloadPDF = async () => {
    const element = document.getElementById('id-card-content');
    if (!element || !member) {
      alert("ID Card content not found or member data missing");
      return;
    }
    
    try {
      // Increment download count
      const endpoint = memberId ? `/api/admin/download-id/${memberId}` : '/api/member/download-id';
      const countRes = await fetch(endpoint, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      
      let currentCount = 0;
      if (countRes.ok) {
        const countData = await countRes.json();
        currentCount = countData.download_count || 0;
      }

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#000000',
        logging: false,
        imageTimeout: 15000,
        removeContainer: true
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [85, 120]
      });
      
      pdf.addImage(imgData, 'PNG', 0, 0, 85, 120);
      const identifier = member.username || member.email || "member";
      const fileName = `ID_Card_${member.full_name.replace(/\s+/g, '_')}_${identifier.replace(/[@.]/g, '_')}_v${currentCount}_${new Date().getTime()}.pdf`;
      pdf.save(fileName);
    } catch (err) {
      console.error("Download error:", err);
      alert("Failed to generate ID card PDF. Please try again.");
    }
  };

  const handlePrint = async () => {
    const element = document.getElementById('id-card-content');
    if (!element || !member) {
      alert("ID Card content not found or member data missing");
      return;
    }

    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#000000',
        imageTimeout: 15000,
        removeContainer: true
      });
      const imgData = canvas.toDataURL('image/png');
      
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        alert("Popup blocked! Please allow popups to print the ID card.");
        return;
      }
      
      printWindow.document.write(`
        <html>
          <head>
            <title>Print ID Card - ${member.full_name}</title>
            <style>
              body { margin: 0; display: flex; justify-content: center; align-items: center; min-height: 100vh; background: #f4f4f4; }
              img { width: 85mm; height: 120mm; box-shadow: 0 0 20px rgba(0,0,0,0.2); }
              @media print {
                body { background: white; margin: 0; padding: 0; }
                img { box-shadow: none; width: 85mm; height: 120mm; }
                @page { margin: 0; size: 85mm 120mm; }
              }
            </style>
          </head>
          <body>
            <img src="${imgData}" id="print-img" />
            <script>
              const img = document.getElementById('print-img');
              img.onload = () => {
                setTimeout(() => {
                  window.print();
                  window.close();
                }, 500);
              };
              // Fallback if onload doesn't fire
              setTimeout(() => {
                if (!window.closed) {
                  window.print();
                  window.close();
                }
              }, 2000);
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    } catch (err) {
      console.error("Print error:", err);
      alert("Failed to prepare ID card for printing.");
    }
  };

  if (!member) return <div className="p-8 text-white">Loading...</div>;

  return (
    <div className="p-8 flex flex-col items-center gap-8">
      <div id="id-card-content" className="w-[320px] h-[480px] bg-zinc-950 border-2 border-primary rounded-[2rem] overflow-hidden relative shadow-2xl flex flex-col">
        <div className="bg-primary p-8 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
          <div className="relative z-10">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Dumbbell className="w-6 h-6 text-white" />
              <span className="text-xl font-black text-white uppercase italic tracking-tighter">Goman's GYM</span>
            </div>
            <p className="text-[10px] text-white/90 uppercase font-bold tracking-[0.3em]">Official Member Pass</p>
          </div>
        </div>
        
        <div className="flex-grow p-8 flex flex-col items-center">
          <div className="relative mb-6">
            <div className="w-32 h-32 rounded-2xl border-4 border-primary/30 overflow-hidden bg-zinc-900 flex items-center justify-center shadow-xl transform rotate-3">
              {member.photo_url ? (
                <img src={member.photo_url} className="w-full h-full object-cover -rotate-3 scale-110" alt="Member" />
              ) : (
                <Users className="w-16 h-16 text-zinc-800 -rotate-3" />
              )}
            </div>
            <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg">
              <UserCheck className="w-4 h-4 text-white" />
            </div>
          </div>
          
          <div className="text-center mb-6">
            <h2 className="text-xl font-black text-white uppercase tracking-tight mb-1">{member.full_name}</h2>
            <div className="inline-block px-3 py-1 bg-primary/10 border border-primary/20 rounded-full">
              <p className="text-primary text-[10px] font-black uppercase tracking-widest">ID: #GYM-{member.id.toString().padStart(4, '0')}</p>
            </div>
          </div>
          
          <div className="w-full space-y-3">
            <div className="flex justify-between items-center p-3 bg-zinc-900/50 rounded-xl border border-zinc-800">
              <span className="text-[8px] text-gray-500 uppercase font-bold">Plan</span>
              <span className="text-white text-[10px] font-black uppercase">{member.plan_name}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-zinc-900/50 rounded-xl border border-zinc-800">
              <span className="text-[8px] text-gray-500 uppercase font-bold">Valid Until</span>
              <span className="text-white text-[10px] font-black uppercase">{member.expiry_date}</span>
            </div>
          </div>
        </div>
        
        <div className="p-4 bg-zinc-900/80 border-t border-zinc-800 text-center">
          <p className="text-[7px] text-gray-600 uppercase font-bold tracking-widest">Authorized Signature</p>
          <div className="mt-2 h-6 border-b border-zinc-800 border-dashed" />
        </div>
      </div>

      <div className="flex gap-4">
        <button onClick={handlePrint} className="bg-zinc-800 hover:bg-zinc-700 text-white px-8 py-3 rounded-xl font-bold uppercase tracking-widest text-xs transition-all flex items-center gap-2">
          Print Card
        </button>
        <button onClick={downloadPDF} className="bg-primary hover:bg-primary-hover text-white px-8 py-3 rounded-xl font-bold uppercase tracking-widest text-xs transition-all flex items-center gap-2 shadow-lg shadow-primary/20">
          Download Pass
        </button>
      </div>
    </div>
  );
};

// --- Member Panel ---

const MemberPanel = ({ token, onThemeChange }: { token: string; onThemeChange: (color: string) => void }) => {
  const [profile, setProfile] = useState<Member | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [editData, setEditData] = useState({
    full_name: '',
    email: '',
    address: '',
    photo_url: '',
    weight: '',
    height: '',
    theme_color: ''
  });

  const fetchData = () => {
    fetch('/api/member/profile', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.ok ? res.json() : Promise.reject('Failed to fetch profile'))
      .then(data => {
        if (!data) return;
        setProfile(data);
        setEditData({
          full_name: data.full_name || '',
          email: data.email || '',
          address: data.address || '',
          photo_url: data.photo_url || '',
          weight: data.weight?.toString() || '',
          height: data.height?.toString() || '',
          theme_color: data.theme_color || '#ef4444'
        });
        if (data.theme_color) onThemeChange(data.theme_color);
      })
      .catch(err => console.error("Profile fetch error:", err));

    fetch('/api/member/payments', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.ok ? res.json() : [])
      .then(setPayments)
      .catch(() => setPayments([]));

    fetch('/api/member/attendance', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.ok ? res.json() : [])
      .then(setAttendance)
      .catch(() => setAttendance([]));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCheckIn = async () => {
    if (isCheckingIn) return;
    setIsCheckingIn(true);
    try {
      const res = await fetch('/api/member/checkin', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        alert("Check-in successful!");
        fetchData();
      } else {
        alert(data.error || "Check-in failed");
      }
    } catch (err) {
      console.error("Check-in error:", err);
      alert("Error connecting to server. Please check your internet connection.");
    } finally {
      setIsCheckingIn(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/member/profile', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({
          ...editData,
          weight: editData.weight ? parseFloat(editData.weight) : null,
          height: editData.height ? parseFloat(editData.height) : null
        })
      });
      if (res.ok) {
        alert("Profile updated!");
        setShowEditProfile(false);
        fetchData();
      }
    } catch (err) {
      alert("Error updating profile");
    }
  };

  if (!profile) return <div className="p-8 text-white">Loading...</div>;

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-black text-white uppercase italic">Welcome, {profile.full_name}</h1>
        <button 
          onClick={() => setShowEditProfile(true)}
          className="bg-zinc-800 hover:bg-zinc-700 text-white px-6 py-2 rounded-xl font-bold uppercase tracking-widest text-xs transition-all"
        >
          Edit Profile
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="bg-zinc-900 p-8 rounded-3xl border border-zinc-800">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-24 h-24 rounded-full border-4 border-primary/20 overflow-hidden mb-4 bg-zinc-950 flex items-center justify-center">
              {profile.photo_url ? (
                <img src={profile.photo_url} className="w-full h-full object-cover" alt="Profile" />
              ) : (
                <div className="text-primary text-3xl font-black">
                  {profile.full_name.charAt(0)}
                </div>
              )}
            </div>
            <h2 className="text-xl font-black text-white uppercase">{profile.full_name}</h2>
            <p className="text-gray-500 text-sm">{profile.email}</p>
            <div className="flex gap-4 mt-4">
              <div className="text-center">
                <p className="text-[8px] text-gray-500 uppercase font-bold">Weight</p>
                <p className="text-white font-bold">{profile.weight || '-'} kg</p>
              </div>
              <div className="text-center">
                <p className="text-[8px] text-gray-500 uppercase font-bold">Height</p>
                <p className="text-white font-bold">{profile.height || '-'} cm</p>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
              <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-1">Current Plan</p>
              <p className="text-white font-bold">{profile.plan_name}</p>
            </div>
            <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
              <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-1">Expiry Date</p>
              <p className={`font-bold ${new Date(profile.expiry_date + 'T23:59:59') >= new Date() ? 'text-green-500' : 'text-red-500'}`}>
                {profile.expiry_date}
              </p>
            </div>
            <button 
              onClick={handleCheckIn}
              disabled={isCheckingIn || (profile.expiry_date && new Date(profile.expiry_date).getTime() + 86399000 < new Date().getTime())}
              className={`w-full py-3 rounded-xl font-bold uppercase tracking-widest text-sm transition-all ${(profile.expiry_date && new Date(profile.expiry_date).getTime() + 86399000 >= new Date().getTime()) ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-zinc-800 text-gray-500 cursor-not-allowed'}`}
            >
              {isCheckingIn ? "Checking in..." : "Check In Now"}
            </button>
            <Link to="/member/id-card" className="w-full bg-primary hover:bg-primary-hover text-white py-3 rounded-xl font-bold uppercase tracking-widest text-sm text-center block transition-all">
              View ID Card
            </Link>
          </div>
        </div>

        {/* Payments & Attendance */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-zinc-900 rounded-3xl border border-zinc-800 overflow-hidden">
            <div className="p-6 border-b border-zinc-800">
              <h3 className="text-white font-bold uppercase tracking-widest text-sm">Payment History</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-zinc-950 text-gray-500 text-[10px] uppercase tracking-widest font-bold">
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {payments.map(p => (
                    <tr key={p.id}>
                      <td className="px-6 py-4 text-gray-400 text-sm">{p.date}</td>
                      <td className="px-6 py-4 text-white font-bold text-sm">₹{p.amount}</td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 bg-green-500/10 text-green-500 rounded-full text-[10px] font-bold uppercase">{p.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-zinc-900 rounded-3xl border border-zinc-800 overflow-hidden">
            <div className="p-6 border-b border-zinc-800">
              <h3 className="text-white font-bold uppercase tracking-widest text-sm">Recent Attendance</h3>
            </div>
            <div className="p-6 grid grid-cols-7 gap-2">
              {Array.from({ length: 14 }).map((_, i) => {
                const date = format(addDays(new Date(), -i), 'yyyy-MM-dd');
                const attended = attendance.find(a => a.date === date);
                return (
                  <div key={i} className={`aspect-square rounded-lg flex flex-col items-center justify-center border ${attended ? 'bg-primary/20 border-primary/50' : 'bg-zinc-950 border-zinc-800'}`}>
                    <span className="text-[8px] text-gray-500 font-bold">{format(addDays(new Date(), -i), 'MMM d')}</span>
                    {attended && <div className="w-1.5 h-1.5 bg-primary rounded-full mt-1" />}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {showEditProfile && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-black text-white uppercase italic">Edit Profile</h2>
                <button onClick={() => setShowEditProfile(false)} className="text-gray-500 hover:text-white"><X /></button>
              </div>
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Full Name</label>
                    <input required value={editData.full_name} onChange={e => setEditData({...editData, full_name: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Email</label>
                    <input required type="email" value={editData.email} onChange={e => setEditData({...editData, email: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Photo URL</label>
                    <input value={editData.photo_url} onChange={e => setEditData({...editData, photo_url: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" placeholder="https://example.com/photo.jpg" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Address</label>
                    <input value={editData.address} onChange={e => setEditData({...editData, address: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Weight (kg)</label>
                    <input type="number" step="0.1" value={editData.weight} onChange={e => setEditData({...editData, weight: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Height (cm)</label>
                    <input type="number" step="0.1" value={editData.height} onChange={e => setEditData({...editData, height: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" />
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Theme Color</label>
                  <div className="flex flex-wrap gap-3">
                    {THEME_COLORS.map(color => (
                      <button
                        key={color.value}
                        type="button"
                        onClick={() => {
                          setEditData({...editData, theme_color: color.value});
                          onThemeChange(color.value);
                        }}
                        className={`w-10 h-10 rounded-full border-2 transition-all ${editData.theme_color === color.value ? 'border-white scale-110' : 'border-transparent opacity-50 hover:opacity-100'}`}
                        style={{ backgroundColor: color.value }}
                      />
                    ))}
                  </div>
                </div>

                <button type="submit" className="w-full bg-primary hover:bg-primary-hover text-white py-4 rounded-xl font-bold uppercase tracking-widest transition-all">
                  Save Profile
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem("gym_token"));
  const [settings, setSettings] = useState<GymSettings | null>(null);
  const [themeColor, setThemeColor] = useState('#ef4444');

  useEffect(() => {
    if (themeColor) {
      document.documentElement.style.setProperty('--primary-color', themeColor);
      const hoverColor = THEME_COLORS.find(c => c.value === themeColor)?.hover || themeColor;
      document.documentElement.style.setProperty('--primary-hover', hoverColor);
    }
  }, [themeColor]);

  useEffect(() => {
    const savedUser = localStorage.getItem("gym_user");
    if (savedUser && token) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      if (parsedUser.theme_color) setThemeColor(parsedUser.theme_color);
    }
    fetchSettings();
  }, []);

  const fetchSettings = () => {
    fetch('/api/public/settings').then(res => res.json()).then(setSettings);
  };

  const handleLogin = (u: User, t: string) => {
    setUser(u);
    setToken(t);
    localStorage.setItem("gym_user", JSON.stringify(u));
    localStorage.setItem("gym_token", t);
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("gym_user");
    localStorage.removeItem("gym_token");
  };

  return (
    <Router>
      <div className="min-h-screen bg-black text-white font-sans selection:bg-red-600 selection:text-white">
        <Navbar user={user} onLogout={handleLogout} settings={settings} />
        
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/plans" element={<Plans />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/bmi" element={<BMICalculator />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<Login onLogin={handleLogin} />} />
            
            {/* Admin Protected Routes */}
            <Route path="/admin" element={user?.role === 'admin' ? <AdminDashboard token={token!} gymSettings={settings} onUpdateSettings={fetchSettings} /> : <Navigate to="/login" />} />
            <Route path="/admin/id-card/:id" element={user?.role === 'admin' ? <IDCardWrapper token={token!} /> : <Navigate to="/login" />} />
            
            {/* Member Protected Routes */}
            <Route path="/member" element={user?.role === 'member' ? <MemberPanel token={token!} onThemeChange={setThemeColor} /> : <Navigate to="/login" />} />
            <Route path="/member/id-card" element={user?.role === 'member' ? <IDCard token={token!} /> : <Navigate to="/login" />} />
          </Routes>
        </main>

        <Footer settings={settings} />
        <WhatsAppButton settings={settings} />
      </div>
    </Router>
  );
}

// Helper to extract ID from URL params
const IDCardWrapper = ({ token }: { token: string }) => {
  const { id } = useParams();
  return <IDCard token={token} memberId={id} />;
};
