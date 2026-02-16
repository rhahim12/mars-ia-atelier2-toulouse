import { t } from "@i18n";
import Tooltip from "../../component/sharedComponent/Tooltip.jsx";

function MediaDiffusion({ 
  register, 
  subtitlesSource,
  posterPreview,
  setPosterPreview,
  isEditMode,
}) {
  return (
    <>
      <p className="font-semibold tracking-wide text-[#FF5845] drop-shadow-sm -700 text-sm mb-4">
        {t("02. MÉDIA & DIFFUSION")}
      </p>
      
      <fieldset className="bg-white rounded-lg shadow-md p-8 space-y-6">
        {isEditMode ? (
          <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            {t("La vidéo ne peut pas être remplacée en mode édition. Créez une nouvelle soumission pour changer la vidéo.")}
          </div>
        ) : (
          <div>
            <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="video">
              {t("Fichier vidéo *")}
            </label>
            <input
              {...register("video")}
              id="video"
              type="file"
              accept="video/*"
              required
              className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-gray-200 file:px-4 file:py-2 file:text-xs file:font-semibold"
            />
            <p className="mt-2 text-xs text-gray-500">
              {t("Votre vidéo sera uploadée automatiquement sur YouTube. La soumission est validée uniquement après contrôle automatique (droits, restrictions, contenu sensible).")}
            </p>
          </div>
        )}

        <div>
          <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="poster">
            {t("Affiche officielle * (Poster)")}
          </label>

          <div className="sm:w-[280px] sm:h-[180px] rounded-md border border-dashed border-gray-300 bg-gray-100 flex items-center justify-center cursor-pointer hover:border-indigo-600 transition relative overflow-hidden">
            <input
              {...register("poster")}
              id="poster"
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setPosterPreview(URL.createObjectURL(file));
                }
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />

            {posterPreview ? (
              <img src={posterPreview} alt={t("Affiche preview")} className="object-cover w-full h-full" />
            ) : (
              <div className="text-xs text-gray-500 pointer-events-none">
                {t("Cliquez pour uploader une affiche (PNG, JPG)")}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <label className="block text-xs uppercase font-semibold text-gray-500 mb-1">
            {t("Sous-titres")}
          </label>

          <div className="flex flex-col md:flex-row md:items-center gap-3 text-xs text-gray-600">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                value="upload"
                {...register("subtitles_source")}
                defaultChecked
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-600"
              />
              {t("Upload .SRT")}
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                value="mediawen"
                {...register("subtitles_source")}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-600"
              />
              {t("Mediawen")}
              <Tooltip text="Mediawen : Votre traducteur intelligent. Un outil professionnel pour générer automatiquement des sous-titres et traduire vos vidéos dans plus de 60 langues en quelques clics. Simple, rapide et précis." />
            </label>
          </div>

          {subtitlesSource !== "mediawen" && (
            <input
              {...register("subtitles")}
              id="subtitles"
              type="file"
              accept=".srt"
              className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-gray-200 file:px-4 file:py-2 file:text-xs file:font-semibold"
            />
          )}

          {subtitlesSource === "mediawen" && (
            <input
              {...register("subtitles_mediawen_ref")}
              id="subtitles_mediawen_ref"
              type="text"
              className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              placeholder={t("Lien ou référence Mediawen")}
            />
          )}
        </div>
      </fieldset>
    </>
  );
}

export default MediaDiffusion;
