import React from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, ShieldAlert, ArrowRight, Lock } from "lucide-react";

const ZoneLockEmptyState = ({ title = "Jurisdiction Configuration Required", description = "To access your dashboard and manage your team, you must first verify and lock your assigned working district/block." }) => {
   const navigate = useNavigate();

   return (
      <div className="flex flex-col items-center justify-center text-center p-8 md:p-20 min-h-[60vh] bg-gray-50/10 rounded-none border-2 border-dashed border-gray-100">
         <div className="relative mb-10">
            <div className="w-24 h-24 bg-amber-50 rounded-none flex items-center justify-center animate-pulse">
               <MapPin size={48} className="text-amber-500" />
            </div>
            <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-white shadow-lg flex items-center justify-center border-2 border-amber-500">
               <Lock size={18} className="text-amber-600" />
            </div>
         </div>

         <div className="max-w-md space-y-4">
            <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight leading-none">
               {title}
            </h2>
            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest leading-relaxed">
               {description}
            </p>
         </div>

         <button
            onClick={() => navigate("/employee/working-zone")}
            className="mt-12 group relative flex items-center gap-4 px-10 py-4 bg-[#3AB000] text-white overflow-hidden transition-all hover:bg-black"
         >
            <span className="text-xs font-black uppercase tracking-[0.3em] relative z-10">Set Working Zone</span>
            <ArrowRight size={18} className="relative z-10 transition-transform group-hover:translate-x-2" />
            
            {/* Hover Background Animation */}
            <div className="absolute inset-0 bg-white/10 -translate-x-full group-hover:translate-x-0 transition-transform duration-300" />
         </button>

         <div className="mt-12 flex items-center gap-2 opacity-30">
            <ShieldAlert size={14} className="text-gray-400" />
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Secure Jurisdiction Protocol</span>
         </div>
      </div>
   );
};

export default ZoneLockEmptyState;
