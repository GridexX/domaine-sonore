import { Badge } from "lucide-react";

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
      </footer>
    )
}

export default Footer;