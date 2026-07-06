import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { useMemo } from "react";

type SidebarProps = {
  isMobile: boolean;
  toggleSidebar: () => void;
};

export function Sidebar({ isMobile, toggleSidebar }: SidebarProps) {
  const [location] = useLocation();
  const { logoutMutation } = useAuth();

  const navItems = useMemo(() => [
    { label: "Home", path: "/", icon: "ri-home-line" },
    { label: "History", path: "/history", icon: "ri-history-line" },
    { label: "About", path: "/about", icon: "ri-information-line" },
  ], []);

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <div 
      className={cn(
        "fixed top-0 bottom-0 lg:left-0 w-[280px] overflow-y-auto bg-dark-surface border-r border-cyan-900/30 z-30 transition-all lg:translate-x-0 shadow-xl",
        isMobile ? "-translate-x-full" : "translate-x-0"
      )}
    >
      {/* Background grid effect */}
      <div className="absolute inset-0 aceternity-grid opacity-20 pointer-events-none"></div>
      
      {/* Decorative elements */}
      <div className="absolute right-0 top-0 bottom-0 w-[1px] bg-gradient-to-b from-cyan-500/30 via-transparent to-transparent"></div>
      <div className="absolute left-0 top-4 w-[15%] h-[1px] bg-gradient-to-r from-cyan-500/30 to-transparent"></div>
      <div className="absolute left-[30%] top-4 w-[30%] h-[1px] bg-gradient-to-r from-cyan-500/20 to-transparent"></div>
      <div className="absolute right-4 top-[15%] h-[20%] w-[1px] bg-gradient-to-b from-cyan-500/20 via-transparent to-transparent"></div>
      
      {/* Holographic elements */}
      <div className="cyber-hologram absolute top-[120px] right-4 opacity-10 scale-75"></div>
      <div className="cyber-hologram absolute bottom-[40px] left-4 opacity-10 scale-50"></div>
      
      <div className="relative z-10">
        {/* Header */}
        <div className="p-5 flex items-center justify-between border-b border-cyan-900/30 relative">
          <div className="flex items-center">
            <div className="relative w-12 h-12 flex items-center justify-center bg-gradient-to-br from-cyan-900/20 to-purple-900/20 border border-cyan-800/30 rounded-sm">
              <i className="ri-vidicon-line text-cyan-400 text-2xl"></i>
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-purple-500/10 opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
            </div>
            <div className="ml-3">
              <h1 className="font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400 text-xl tracking-wide">GEMINI</h1>
              <p className="text-xs font-mono text-cyan-500/70 -mt-1">YOUTUBE SUMMARIZER</p>
            </div>
          </div>
          
          <button 
            className="lg:hidden w-8 h-8 flex items-center justify-center rounded-sm border border-cyan-900/30 bg-dark-lighter text-cyan-400" 
            onClick={toggleSidebar}
          >
            <i className="ri-close-line"></i>
          </button>
        </div>
        
        {/* Navigation items */}
        <div className="p-4 space-y-2">
          {navItems.map((item, index) => {
            const isActive = location === item.path;
            const colors = [
              { bg: "from-cyan-900/10 to-cyan-900/5", border: "border-cyan-900/30", text: "text-cyan-400", hover: "group-hover:border-cyan-500/50" },
              { bg: "from-purple-900/10 to-purple-900/5", border: "border-purple-900/30", text: "text-purple-400", hover: "group-hover:border-purple-500/50" },
              { bg: "from-pink-900/10 to-pink-900/5", border: "border-pink-900/30", text: "text-pink-400", hover: "group-hover:border-pink-500/50" },
            ];
            const color = colors[index % colors.length];
            
            return (
              <Link 
                key={item.path}
                href={item.path}
                onClick={() => isMobile && toggleSidebar()}
                className={cn(
                  "group p-3 flex items-center w-full rounded-sm cursor-pointer transition-all duration-300 border",
                  isActive 
                    ? `bg-gradient-to-r ${color.bg} ${color.border} backdrop-blur-sm shadow-md` 
                    : `hover:bg-gradient-to-r ${color.bg} border-transparent hover:${color.border}`
                )}
              >
                <div className={cn(
                  "w-10 h-10 flex items-center justify-center rounded-sm mr-3 transition-colors",
                  isActive 
                    ? `bg-gradient-to-br ${color.bg} ${color.border}` 
                    : `border ${color.border}`
                )}>
                  <i className={cn(item.icon, "text-xl", color.text)}></i>
                </div>
                
                <div className="text-left">
                  <span className={cn(
                    "block font-mono font-bold tracking-wide text-sm", 
                    isActive ? color.text : "text-gray-400 group-hover:text-gray-300"
                  )}>
                    {item.label.toUpperCase()}
                  </span>
                  
                  <div className="mt-0.5 h-0.5 w-0 group-hover:w-full transition-all duration-300 bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent"></div>
                </div>
                
                {isActive && (
                  <div className="ml-auto">
                    <div className={cn("h-1.5 w-1.5 rounded-full animate-pulse", color.text)}></div>
                  </div>
                )}
              </Link>
            );
          })}
        </div>
        
        <div className="px-4 pb-4">
          <div className="cyber-line my-2"></div>
          
          {/* Logout button */}
          <button
            onClick={handleLogout}
            className="group p-3 flex items-center w-full rounded-sm cursor-pointer transition-all duration-300 border hover:bg-gradient-to-r from-red-900/10 to-red-900/5 border-transparent hover:border-red-900/30"
          >
            <div className="w-10 h-10 flex items-center justify-center rounded-sm mr-3 border border-red-900/30">
              <i className="ri-logout-box-line text-xl text-red-400"></i>
            </div>
            
            <div className="text-left">
              <span className="block font-mono font-bold tracking-wide text-sm text-gray-400 group-hover:text-gray-300">
                LOGOUT
              </span>
              
              <div className="mt-0.5 h-0.5 w-0 group-hover:w-full transition-all duration-300 bg-gradient-to-r from-transparent via-red-500/50 to-transparent"></div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
