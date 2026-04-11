import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

export const AuthPageShell = ({ children, logo }: { children: React.ReactNode; logo: string }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <div className="flex min-h-screen bg-white">
      {/* Left Side: Hero (Hidden on Mobile) */}
      <div className="relative hidden w-1/2 flex-col bg-zinc-950 p-12 text-white lg:flex overflow-hidden">

        {/* Central Graphic / Large Icon to fill the "blank" space */}
        <div className="relative flex flex-1 items-center justify-center">
          <div className="relative">
            {/* The Main Icon */}
            <img 
              src="/icon.png" 
              alt="" 
              className="hover:cursor-pointer relative z-10 h-64 w-64 object-contain opacity-90 drop-shadow-[0_20px_50px_rgba(249,115,22,0.3)]" 
              onClick={() => navigate("/")}
            />
            {/* Ambient Glow behind the icon */}
            <div className="absolute inset-0 -z-10 bg-orange-500/20 blur-[120px] rounded-full" />
          </div>
        </div>
        
        {/* Bottom Quote */}
        <div className="relative z-10 mt-auto">
          <blockquote className="space-y-4 border-l-2 border-orange-500 pl-6">
            <p className="text-xl font-medium leading-relaxed italic text-zinc-200">
              &ldquo;{t("auth_shell_quote")}&rdquo;
            </p>
            <footer className="text-sm font-semibold uppercase tracking-widest text-zinc-500">
              — {t("auth_shell_attribution")}
            </footer>
          </blockquote>
        </div>
        
        {/* Subtle Background Pattern */}
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
      </div>

      {/* Right Side: Form (Full width on Mobile) */}
      <div className="flex w-full items-center justify-center bg-zinc-50/50 px-6 py-12 lg:w-1/2 lg:bg-white">
        <div className="w-full max-w-sm">
          {/* Mobile-only Logo Header */}
          <div className="mb-8 flex items-center justify-center gap-2 lg:hidden">
            <img src={logo} alt="Logo" className="h-8 w-8" />
            <span className="text-xl font-bold">Recipy</span>
          </div>
          
          {children}
        </div>
      </div>
    </div>
  );
};