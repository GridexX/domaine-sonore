import { useState } from "react";
import { NavButtons } from "./nav-buttons";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useFirstLoad } from "@/hooks/useFirstLoad";

export const Navbar = () => {
    
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { isFirstLoad } = useFirstLoad();

    return(
        <>
        <nav className={`relative z-50 flex justify-between items-center mb-8 md:mb-12 ${isFirstLoad ? 'animate-fade-in-down' : ''}`}>
            <div className="flex items-center space-x-2 group">
              <Link href="/" className={`text-2xl md:text-4xl font-bold bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent bg-300% ${isFirstLoad ? 'animate-gradient' : ''}`}>
                Domaine Sonore
              </Link>
            </div>

            {/* Desktop Navigation */}
            <NavButtons 
              variant="desktop"
              isFirstLoad={isFirstLoad}
            />

            {/* Mobile Menu Button */}
            <button
              className="md:hidden text-white p-2 z-50 relative"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </nav>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className={`md:hidden fixed top-20 left-0 right-0 z-50 bg-black/95 backdrop-blur-xl border-t border-blue-500/20 p-4 shadow-2xl ${isFirstLoad ? 'animate-fade-in-down' : ''}`}>
              <NavButtons 
                variant="mobile"
                isFirstLoad={isFirstLoad}
              />
            </div>
          )}

          {/* Mobile menu spacer to push content down when menu is open */}
          {mobileMenuOpen && (
            <div className="md:hidden h-32 mb-4" />
          )}
        </>
    );
}

export default Navbar;