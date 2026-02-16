import { t } from "@i18n";
import { Link } from "react-router";

function Certification({ register, errors }) {
  return (
    <>
      <p className="font-semibold tracking-wide text-[#FF5845] drop-shadow-sm text-sm mb-2">
        {t("05. CERTIFICATIONS")}
      </p>

      <fieldset className="bg-white rounded-lg shadow-md p-8 space-y-4">

        {/* Droits d’auteur */}
        <label className="flex items-start gap-3 text-xs text-gray-600">
          <input
            type="checkbox"
            {...register("rights_confirmed", { required: true })}
            className="mt-0.5 h-4 w-4"
          />
          <span>{t("Je certifie détenir les droits d'auteur de cette œuvre*.")}</span>
        </label>
        {errors.rights_confirmed && (
          <p className="text-red-400 text-xs">
            {t("Ce champ est obligatoire")}
          </p>
        )}

        {/* Règlement intérieur */}
        <label className="flex items-start gap-3 text-xs text-gray-600">
          <input
            type="checkbox"
            {...register("rules_acceptation", { required: true })}
            className="mt-0.5 h-4 w-4"
          />
          <span>
            {t("J'accepte le")}{" "}
            <Link
              to="/internal-regulations"
              target="_blank"
              className="text-[#246BAD] underline hover:text-[#1b4f7a]"
            >
              {t("règlement intérieur du festival")}
            </Link>
            *
          </span>
        </label>
        {errors.rules_acceptation && (
          <p className="text-red-400 text-xs">
            {t("Vous devez accepter le règlement")}
          </p>
        )}

        {/* Consentement promo */}
        <label className="flex items-start gap-3 text-xs text-gray-600">
          <input
            type="checkbox"
            {...register("promo_consent")}
            className="mt-0.5 h-4 w-4"
          />
          <span>
            {t("J'autorise l'utilisation d'extraits à des fins de promotion.")}
          </span>
        </label>

      </fieldset>
    </>
  );
}

export default Certification;
