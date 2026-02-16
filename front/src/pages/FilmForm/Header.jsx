import { useNavigate } from "react-router";
import { t } from "@i18n";

function Header({ directorProfile }) {
  const navigate = useNavigate();

  return (
    <header className="flex justify-between items-center mb-8">
      <button
        type="button"
        onClick={() => navigate("/director")}
        className="text-gray-400 hover:text-gray-600 flex items-center gap-2 text-sm"
      >
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          className="h-5 w-5" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth={2} 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          viewBox="0 0 24 24"
        >
          <polyline points="15 18 9 12 15 6" />
        </svg>
        {t("RETOUR TABLEAU DE BORD")}
      </button>

      <div className="ml-auto flex items-center gap-5 text-sm">
        <div className="flex flex-col text-right">
          <span className="font-semibold">
            {directorProfile?.first_name || directorProfile?.last_name
              ? `${directorProfile?.first_name ?? ""} ${directorProfile?.last_name ?? ""}`.trim()
              : t("RÉALISATEUR")}
          </span>
          <span className="text-xs text-[#FF5845] drop-shadow-sm -500">
            {t("RÉALISATEUR")}
          </span>
        </div>

        <div className="h-10 w-10 overflow-hidden rounded-lg bg-[#E2E8F0] flex items-center justify-center text-xs font-bold text-gray-600">
          {directorProfile?.avatar_url ? (
            <img
              src={directorProfile.avatar_url}
              alt={t("Avatar réalisateur")}
              className="h-full w-full object-cover"
            />
          ) : (
            directorProfile?.first_name?.[0] || "R"
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;