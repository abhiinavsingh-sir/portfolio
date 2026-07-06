import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { getQueryFn } from "@/lib/queryClient";
import { useState, useRef, useEffect } from "react";
import { Link } from "wouter";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

type NavbarProps = {
  toggleSidebar: () => void;
};

export function Navbar({ toggleSidebar }: NavbarProps) {
  const { user, logoutMutation } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  // Get user usage info
  type UsageData = {
    used: number;
    limit: number;
    remaining: number;
  };
  
  const { data: usageData } = useQuery<UsageData>({
    queryKey: ["/api/usage"],
    queryFn: getQueryFn({ on401: "throw" }),
    enabled: !!user,
  });
  
  const handleLogout = () => {
    logoutMutation.mutate();
    setDropdownOpen(false);
  };
  
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    
    // Add a small delay to ensure the event listener doesn't fire immediately
    if (dropdownOpen) {
      setTimeout(() => {
        document.addEventListener("mousedown", handleClickOutside);
      }, 100);
    }
    
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownOpen]);

  // Get user initials for avatar
  const getUserInitials = () => {
    if (!user) return 'U';
    if (user.username) {
      return user.username.substring(0, 2).toUpperCase();
    }
    return user.email?.substring(0, 2).toUpperCase() || 'U';
  };

  return (
    <div className="bg-dark-surface border-b border-cyan-900/30 p-3 flex justify-between items-center relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent"></div>
        <div className="absolute top-0 left-[5%] w-[1px] h-full bg-gradient-to-b from-cyan-500/30 via-transparent to-transparent"></div>
        <div className="absolute top-0 left-[30%] w-[1px] h-[60%] bg-gradient-to-b from-cyan-500/20 via-transparent to-transparent"></div>
        <div className="absolute top-0 right-[15%] w-[1px] h-[70%] bg-gradient-to-b from-pink-500/20 via-transparent to-transparent"></div>
      </div>
      
      <div className="flex items-center space-x-3 z-10">
        <button 
          className="text-cyan-400 text-xl cursor-pointer lg:hidden bg-dark-lighter p-2 rounded-sm transform skew-x-6 border border-cyan-900/30 hover:bg-cyan-900/20 transition-colors duration-300" 
          onClick={toggleSidebar}
        >
          <i className="ri-menu-line"></i>
        </button>
        
        <div className="hidden md:flex items-center space-x-1 text-cyan-400/70 text-sm font-mono">
          <div className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-pulse"></div>
          <span className="aceternity-text-gradient font-heading text-lg tracking-wider font-bold">GEMINI</span>
          <span className="font-mono text-xs tracking-widest">SUMMARIZER</span>
        </div>
      </div>
      
      <div className="ml-auto flex items-center gap-3 z-10">
        {usageData && (
          <div className="flex items-center bg-dark-lighter px-3 py-1.5 border border-cyan-900/40 rounded-sm text-cyan-400 font-mono text-xs transform perspective-700 hover:rotate-x-1 transition-transform duration-300">
            <div className="mr-2 relative">
              <div className="w-4 h-4 rounded-full border-[1.5px] border-cyan-500/50 flex items-center justify-center">
                <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
              </div>
              <div className="absolute -top-[2px] -right-[2px] -bottom-[2px] -left-[2px] border border-cyan-500/30 rounded-full animate-ping opacity-75"></div>
            </div>
            <div className="flex flex-col text-[9px] leading-tight">
              <span className="text-gray-400">DAILY QUOTA</span>
              <span className="text-xs">{usageData.remaining}/{usageData.limit} AVAILABLE</span>
            </div>
          </div>
        )}
        
        {/* Profile Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="px-2 py-1 flex items-center space-x-2 bg-dark-lighter focus:outline-none border border-cyan-900/30 rounded-sm transform skew-x-6 hover:bg-cyan-900/10 transition-colors duration-300"
          >
            <Avatar className="h-8 w-8 bg-gradient-to-r from-cyan-500 to-purple-500 text-black transform -skew-x-6">
              <AvatarFallback className="font-heading font-bold">{getUserInitials()}</AvatarFallback>
            </Avatar>
            <span className="font-mono text-sm hidden sm:inline text-cyan-400/90">{user?.username}</span>
            <i className={`ri-arrow-${dropdownOpen ? 'up' : 'down'}-s-line text-cyan-400/70 transform -skew-x-6`}></i>
          </button>
          
          {dropdownOpen && (
            <div style={{ position: 'fixed', top: '60px', right: '20px' }} className="w-64 shadow-lg z-[100] aceternity-card backdrop-blur-md">
              <div className="relative overflow-hidden">
                {/* Holographic decoration */}
                <div className="absolute top-3 right-3 cyber-hologram opacity-30 scale-50"></div>
                
                {/* Header with user info */}
                <div className="px-5 py-4 border-b border-cyan-900/30 relative">
                  <div className="cyber-line absolute top-0 left-0 right-0 my-0"></div>
                  <p className="text-base aceternity-text-gradient font-heading tracking-wider font-bold">{user?.username}</p>
                  <p className="text-xs text-cyan-400/70 font-mono mt-1 flex items-center">
                    <i className="ri-mail-line mr-1.5"></i>
                    {user?.email}
                  </p>
                </div>
                
                {/* Menu options */}
                <div className="py-1">
                  {/* Profile Settings */}
                  <Link
                    to="/profile"
                    className="group flex items-center px-5 py-3 text-sm text-cyan-400/80 hover:bg-dark-lighter cursor-pointer border-b border-cyan-900/20"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <div className="w-8 h-8 rounded-sm bg-cyan-900/20 border border-cyan-700/30 flex items-center justify-center mr-3 group-hover:bg-cyan-900/30 transition-colors">
                      <i className="ri-user-settings-line text-cyan-400"></i>
                    </div>
                    <div>
                      <p className="font-mono font-bold">PROFILE SETTINGS</p>
                      <p className="text-xs text-gray-400 mt-0.5">Edit your account details</p>
                    </div>
                    <i className="ri-arrow-right-line ml-auto opacity-0 group-hover:opacity-100 transition-opacity"></i>
                  </Link>
                  
                  {/* About */}
                  <Link
                    to="/about"
                    className="group flex items-center px-5 py-3 text-sm text-purple-400/80 hover:bg-dark-lighter cursor-pointer border-b border-cyan-900/20"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <div className="w-8 h-8 rounded-sm bg-purple-900/20 border border-purple-700/30 flex items-center justify-center mr-3 group-hover:bg-purple-900/30 transition-colors">
                      <i className="ri-information-line text-purple-400"></i>
                    </div>
                    <div>
                      <p className="font-mono font-bold">ABOUT</p>
                      <p className="text-xs text-gray-400 mt-0.5">Learn about this project</p>
                    </div>
                    <i className="ri-arrow-right-line ml-auto opacity-0 group-hover:opacity-100 transition-opacity"></i>
                  </Link>
                  
                  {/* Logout */}
                  <button
                    onClick={handleLogout}
                    className="group w-full flex items-center px-5 py-3 text-sm text-pink-400/80 hover:bg-dark-lighter"
                  >
                    <div className="w-8 h-8 rounded-sm bg-pink-900/20 border border-pink-700/30 flex items-center justify-center mr-3 group-hover:bg-pink-900/30 transition-colors">
                      <i className="ri-logout-box-line text-pink-400"></i>
                    </div>
                    <div className="text-left">
                      <p className="font-mono font-bold">LOGOUT</p>
                      <p className="text-xs text-gray-400 mt-0.5">Sign out of your account</p>
                    </div>
                    <i className="ri-arrow-right-line ml-auto opacity-0 group-hover:opacity-100 transition-opacity"></i>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
