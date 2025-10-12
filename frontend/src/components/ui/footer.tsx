"use client";

import { Badge } from "./badge";

const Footer = () => {
    return (
        <footer className="relative border-t border-blue-500/20 py-12 md:py-20 bg-black">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-col md:flex-row justify-between items-center mb-8 md:mb-12 space-y-6 md:space-y-0">
            <div className="flex items-center space-x-4 group">
              <span className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-transparent">Domaine Sonore</span>
              <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/50 text-xs md:text-sm font-medium px-3 md:px-4 py-1.5 md:py-2">
                Montpellier 34
              </Badge>
            </div>
            <div className="text-gray-400 text-center md:text-right">
              <div className="font-semibold text-blue-300 mb-2 md:mb-3 text-lg md:text-xl">Un projet 100% montpelliérain</div>
              <div className="text-sm md:text-base">Bar • Club • Festival</div>
            </div>
          </div>

          <div className="text-center text-gray-500 text-sm md:text-base">
            © 2025 Domaine Sonore. All rights reserved.
          </div>
        </div>
        <style jsx>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        
        @keyframes grid {
          0% { transform: translate(0, 0); }
          100% { transform: translate(40px, 40px); }
        }
        
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes fade-in-down {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes gradient {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        
        @keyframes pulse-glow {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.1); }
        }
        
        @keyframes expand {
          from { width: 0; }
          to { width: 100%; }
        }
        
        .animate-blob {
          animation: blob 7s infinite;
        }
        
        .animate-fade-in-up {
          animation: fade-in-up 1s ease-out forwards;
        }
        
        .animate-fade-in-down {
          animation: fade-in-down 0.5s ease-out forwards;
        }
        
        .animate-gradient {
          animation: gradient 3s ease infinite;
        }
        
        .animate-expand {
          animation: expand 1s ease-out;
        }
        
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        
        .animation-delay-6000 {
          animation-delay: 6s;
        }
        
        .animation-delay-400 {
          animation-delay: 0.4s;
        }
        
        .animation-delay-800 {
          animation-delay: 0.8s;
        }
        
        .bg-300% {
          background-size: 300% 300%;
        }

        .grayscale-filter {
          filter: grayscale(66%);
        }

      `}</style>
      </footer>
    )
}

export default Footer;