import { t } from "@i18n";

function Team({ 
  register, 
  errors,
  collaborators,
  newCollaborator,
  setNewCollaborator,
  handleAddCollaborator,
  handleRemoveCollaborator
}) {
  return (
    <>
      <p className="font-semibold tracking-wide mb-4 text-[#FF5845] drop-shadow-sm-700">
        {t("04. COORDONNÉES DU RÉALISATEUR")}
      </p>
      
      <fieldset className="bg-white rounded-lg shadow-md p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="director_first_name">
              {t("Prénom*")}
            </label>
            <input
              {...register("director_first_name", { required: true })}
              id="director_first_name"
              type="text"
              className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              placeholder={t("Jean")}
            />
            {errors.director_first_name && <p className="text-red-300 text-xs mt-1">{errors.director_first_name.message}</p>}
          </div>

          <div>
            <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="director_last_name">
              {t("Nom*")}
            </label>
            <input
              {...register("director_last_name", { required: true })}
              id="director_last_name"
              type="text"
              className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              placeholder={t("Dupont")}
            />
            {errors.director_last_name && <p className="text-red-300 text-xs mt-1">{errors.director_last_name.message}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="director_email">
              {t("Email*")}
            </label>
            <input
              {...register("director_email", { required: true })}
              id="director_email"
              type="email"
              className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              placeholder={t("jean.dupont@email.com")}
            />
            {errors.director_email && <p className="text-red-300 text-xs mt-1">{errors.director_email.message}</p>}
          </div>

          <div>
            <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="director_phone">
              {t("Téléphone")}
            </label>
            <input
              {...register("director_phone")}
              id="director_phone"
              type="tel"
              className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              placeholder={t("+33 x xx xx xx xx")}
            />
          </div>
        </div>

        <div className="bg-gray-50 rounded-xl p-5">
          <p className="text-xs font-semibold text-gray-500 mb-4">
            {t("Collaborateurs (optionnel)")}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-600">{t("Civilité*")}</label>
              <div className="relative">
                <select
                  value={newCollaborator.civility}
                  onChange={(e) => setNewCollaborator({ ...newCollaborator, civility: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm text-gray-800 appearance-none focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all"
                >
                  <option value="">--</option>
                  <option value="M.">M.</option>
                  <option value="Mme">Mme</option>
                </select>
                <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-600">{t("Prénom et nom*")}</label>
              <input
                type="text"
                value={newCollaborator.fullname}
                onChange={(e) => setNewCollaborator({ ...newCollaborator, fullname: e.target.value })}
                placeholder={t("Jean Dupont")}
                className="w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-600">{t("Profession*")}</label>
              <input
                type="text"
                value={newCollaborator.profession}
                onChange={(e) => setNewCollaborator({ ...newCollaborator, profession: e.target.value })}
                placeholder={t("Réalisateur")}
                className="w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-600">{t("Email*")}</label>
              <input
                type="email"
                value={newCollaborator.email}
                onChange={(e) => setNewCollaborator({ ...newCollaborator, email: e.target.value })}
                placeholder={t("exemple@email.com")}
                className="w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-600">{t("Téléphone*")}</label>
              <input
                type="tel"
                value={newCollaborator.mobilephone}
                onChange={(e) => setNewCollaborator({ ...newCollaborator, mobilephone: e.target.value })}
                placeholder={t("+33 6 12 34 56 78")}
                className="w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all"
              />
            </div>
          </div>

          <div className="flex justify-end mt-4">
            <button
              type="button"
              onClick={handleAddCollaborator}
              className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-lg shadow-sm hover:bg-gray-800 transition-all duration-200 text-xs font-bold"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
              {t("Ajouter un collaborateur")}
            </button>
          </div>
        </div>

        {collaborators.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-gray-700 px-1">{t("Collaborateurs ajoutés :")}</h4>

            {collaborators.map((collab) => (
              <div
                key={collab.id}
                className="group bg-white border border-gray-300 hover:border-purple-400 rounded-lg p-4 transition-all duration-200 hover:shadow-sm"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4 flex-1">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">{t("Civilité")}</p>
                      <p className="text-sm font-semibold text-gray-900">{collab.civility}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">{t("Nom")}</p>
                      <p className="text-sm font-semibold text-gray-900">{collab.fullname}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">{t("Profession")}</p>
                      <p className="text-sm text-gray-700">{collab.profession}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">{t("Email")}</p>
                      <p className="text-sm text-gray-700">{collab.email}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">{t("Téléphone")}</p>
                      <p className="text-sm text-gray-700">{collab.mobilephone}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveCollaborator(collab.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
                    title={t("Supprimer")}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {collaborators.length === 0 && (
          <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
            <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-10 w-10 text-gray-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <p className="text-sm font-medium text-gray-600">{t("Aucun collaborateur ajouté")}</p>
            <p className="text-xs text-gray-500 mt-1">{t("Remplissez le formulaire et cliquez sur \"Ajouter un collaborateur\"")}</p>
          </div>
        )}

        <div>
          <label className="block text-xs uppercase font-semibold text-gray-500 mb-3">
            {t("Liens réseaux sociaux*")}
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] uppercase font-semibold text-gray-400 mb-1" htmlFor="director_social_instagram">
                {t("Instagram")}
              </label>
              <input
                {...register("director_social_instagram")}
                id="director_social_instagram"
                type="url"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder={t("https://instagram.com/...")}
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase font-semibold text-gray-400 mb-1" htmlFor="director_social_x">
                {t("X (Twitter)")}
              </label>
              <input
                {...register("director_social_x")}
                id="director_social_x"
                type="url"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder={t("https://x.com/...")}
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase font-semibold text-gray-400 mb-1" htmlFor="director_social_tiktok">
                {t("TikTok")}
              </label>
              <input
                {...register("director_social_tiktok")}
                id="director_social_tiktok"
                type="url"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder={t("https://tiktok.com/@...")}
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase font-semibold text-gray-400 mb-1" htmlFor="director_social_facebook">
                {t("Facebook")}
              </label>
              <input
                {...register("director_social_facebook")}
                id="director_social_facebook"
                type="url"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder={t("https://facebook.com/...")}
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase font-semibold text-gray-400 mb-1" htmlFor="director_social_linkedin">
                {t("LinkedIn")}
              </label>
              <input
                {...register("director_social_linkedin")}
                id="director_social_linkedin"
                type="url"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder={t("https://linkedin.com/in/...")}
              />
            </div>
          </div>
          <input type="hidden" {...register("director_social_links", { required: true })} />
          {errors.director_social_links && <p className="text-red-300 text-xs mt-2">{errors.director_social_links.message}</p>}
        </div>
      </fieldset>
    </>
  );
}

export default Team;