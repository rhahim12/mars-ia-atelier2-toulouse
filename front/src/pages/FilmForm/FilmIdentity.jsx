import { t } from "@i18n";
import Tooltip from "../../component/sharedComponent/Tooltip.jsx";

function FilmIdentity({ 
  register, 
  errors, 
  musicCredits, 
  musicInput,
  setMusicInput,
  addMusicCredit,
  removeMusicCredit 
}) {
  return (
    <>
      <p className="font-semibold tracking-wide text-[#FF5845] drop-shadow-sm -700 text-sm mb-4">
        {t("01. IDENTITÉ DU FILM")}
      </p>
      
      <fieldset className="bg-white rounded-lg shadow-md p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:space-x-8 gap-4">
          <div className="flex-1">
            <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="title">
              {t("Titre de l'oeuvre* (FR)")}
            </label>
            <input
              {...register("title", { required: true })}
              id="title"
              type="text"
              className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              placeholder={t("Titre du film")}
            />
            {errors.title && <p className="text-red-300 text-xs mt-1">{errors.title.message}</p>}
          </div>

          <div className="flex-1">
            <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="title_en">
              {t("Titre de l'oeuvre* (EN)")}
            </label>
            <input
              {...register("title_en", { required: true })}
              id="title_en"
              type="text"
              className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              placeholder={t("English title")}
            />
            {errors.title_en && <p className="text-red-300 text-xs mt-1">{errors.title_en.message}</p>}
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:space-x-8 gap-4">
          <div className="flex-1">
            <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="year">
              {t("Année*")}
            </label>
            <input
              {...register("year", { required: true })}
              id="year"
              type="number"
              min="1900"
              max="2100"
              className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              placeholder={t("2026")}
            />
            {errors.year && <p className="text-red-300 text-xs mt-1">{errors.year.message}</p>}
          </div>

          <div className="flex-1">
            <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="duration_seconds">
              {t("Durée* (secondes)")}
            </label>
            <input
              {...register("duration_seconds", { required: true })}
              id="duration_seconds"
              type="number"
              min="1"
              className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              placeholder={t("900")}
            />
            {errors.duration_seconds && <p className="text-red-300 text-xs mt-1">{errors.duration_seconds.message}</p>}
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:space-x-8 gap-4">
          <div className="flex-1">
            <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="country">
              {t("Pays d'origine*")}
            </label>
            <input
              {...register("country", { required: true })}
              id="country"
              type="text"
              className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              placeholder={t("France")}
            />
            {errors.country && <p className="text-red-300 text-xs mt-1">{errors.country.message}</p>}
          </div>

          <div className="flex-1">
            <label className="block text-xs font-semibold text-gray-500 mb-1" htmlFor="language">
              LANGUE DE DIFFUSION*
            </label>
            <input
              {...register("language", { required: "La langue de diffusion est requise" })}
              id="language"
              type="text"
              className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
              placeholder="Français"
            />
            {errors.language && <p className="text-red-300 text-xs mt-1">{errors.language.message}</p>}
          </div>

          <div className="flex-1">
            <label className="block text-xs font-semibold text-gray-500 mb-1" htmlFor="original_language">
              LANGUE ORIGINALE*
            </label>
            <input
              {...register("original_language", { required: true })}
              id="original_language"
              type="text"
              className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              placeholder={t("Français")}
            />
            {errors.original_language && <p className="text-red-300 text-xs mt-1">{errors.original_language.message}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div>
            <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="synopsis">
              {t("Description / Synopsis* (FR)")}
            </label>
            <textarea
              {...register("synopsis", { required: true })}
              id="synopsis"
              rows={4}
              className="w-full rounded-md border border-gray-300 bg-gray-100 py-3 px-4 text-sm placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-600"
              placeholder={t("Résumé du film...")}
            />
            {errors.synopsis && <p className="text-red-300 text-xs mt-1">{errors.synopsis.message}</p>}
          </div>

          <div>
            <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="synopsis_en">
              {t("Description / Synopsis* (EN)")}
            </label>
            <textarea
              {...register("synopsis_en", { required: true })}
              id="synopsis_en"
              rows={4}
              className="w-full rounded-md border border-gray-300 bg-gray-100 py-3 px-4 text-sm placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-600"
              placeholder={t("English synopsis...")}
            />
            {errors.synopsis_en && <p className="text-red-300 text-xs mt-1">{errors.synopsis_en.message}</p>}
          </div>
        </div>

        <div>
          <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="music_credits">
            {t("Droits d'auteurs musique / banques de sons*")}
            <Tooltip text="Si vous utilisez une musique dans votre film, il vous faut en être l'ayant droit ou avoir acquis l'autorisation d'usage auprès de l'auteur ou de ses ayants droit. Une preuve pourra vous être demandée par notre équipe. De nombreuses musiques sont par ailleurs libres de droit, par exemple la bibliothèque audio de YouTube. En suivant, merci d'indiquer les crédits musicaux, licences ou banques de sons utilisées" />
          </label>

          <div className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-sm focus-within:ring-2 focus-within:ring-indigo-600">
            <div className="flex flex-wrap gap-2">
              {musicCredits.map((credit) => (
                <span key={credit} className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-semibold text-gray-700">
                  {credit}
                  <button
                    type="button"
                    onClick={() => removeMusicCredit(credit)}
                    className="text-gray-400 hover:text-gray-700"
                    aria-label={`Retirer ${credit}`}
                  >
                    {t("×")}
                  </button>
                </span>
              ))}
              <input
                id="music_credits"
                type="text"
                value={musicInput}
                onChange={(event) => setMusicInput(event.target.value)}
                onBlur={() => addMusicCredit(musicInput)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addMusicCredit(musicInput);
                  }
                }}
                className="min-w-[200px] flex-1 bg-transparent py-1 text-sm text-gray-700 placeholder-gray-400 focus:outline-none"
                placeholder={t("Ajoutez un crédit puis Entrée")}
              />
            </div>
          </div>
          <input type="hidden" {...register("music_credits", { required: true })} />
        </div>
      </fieldset>
    </>
  );
}

export default FilmIdentity;
