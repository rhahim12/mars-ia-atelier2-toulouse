import { t } from "@i18n";

function Technology({ 
  register, 
  errors,
  aiStackQuery,
  setAiStackQuery,
  aiStackOpen,
  setAiStackOpen,
  aiStackSelected,
  filteredAiTools,
  addAiStackTool,
  removeAiStackTool
}) {
  return (
    <>
      <p className="font-semibold tracking-wide uppercase text-xs mb-4 text-[#FF5845] drop-shadow-sm -700">
        {t("03. DÉCLARATION TECHNOLOGIQUE")}
      </p>
      
      <fieldset className="bg-gray-900 text-gray-300 rounded-lg p-8 space-y-6">
        <p className="text-xs border border-gray-700 rounded-md p-4 leading-tight">
          {t("MARS.A.I exige une transparence totale sur l'utilisation de l'intelligence artificielle.\n            Sélectionnez tous les outils génératifs sollicités dans votre processus créatif.")}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs uppercase font-semibold text-gray-400 mb-1 mt-6" htmlFor="ai_classification">
              {t("Classification IA*")}
            </label>
            <div className="space-y-2 text-xs text-gray-300">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  value="Hybride"
                  {...register("ai_classification", { required: true })}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-600"
                />
                {t("Hybride")}
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  value="100% IA"
                  {...register("ai_classification", { required: true })}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-600"
                />
                {t("100% IA")}
              </label>
            </div>
            {errors.ai_classification && <p className="text-red-400 text-xs mt-1">{errors.ai_classification.message}</p>}
          </div>

          <div>
            <label className="block text-xs uppercase font-semibold text-gray-400 mb-1 mt-6" htmlFor="ai_stack">
              {t("Stack IA*")}
            </label>
            <div className="relative">
              <input
                id="ai_stack"
                type="text"
                value={aiStackQuery}
                onChange={(event) => setAiStackQuery(event.target.value)}
                onFocus={() => setAiStackOpen(true)}
                onBlur={() => setTimeout(() => setAiStackOpen(false), 150)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    if (filteredAiTools.length) {
                      addAiStackTool(filteredAiTools[0]);
                    }
                  }
                  if (event.key === "Escape") {
                    setAiStackOpen(false);
                  }
                }}
                className="w-full rounded-md border border-gray-700 bg-gray-800 py-2 px-3 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder={t("Rechercher un outil IA")}
              />

              {aiStackOpen && filteredAiTools.length > 0 && (
                <ul className="absolute z-10 mt-1 max-h-48 w-full overflow-auto rounded-md border border-gray-700 bg-gray-800 text-sm text-gray-200">
                  {filteredAiTools.map((tool) => (
                    <li key={tool}>
                      <button
                        type="button"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => addAiStackTool(tool)}
                        className="w-full px-3 py-2 text-left hover:bg-gray-700"
                      >
                        {tool}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {aiStackSelected.map((tool) => (
                <span key={tool} className="inline-flex items-center gap-2 rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-xs uppercase tracking-wide text-gray-200">
                  {tool}
                  <button
                    type="button"
                    onClick={() => removeAiStackTool(tool)}
                    className="text-gray-400 hover:text-white"
                    aria-label={`Retirer ${tool}`}
                  >
                    {t("×")}
                  </button>
                </span>
              ))}
            </div>
            <input type="hidden" {...register("ai_stack", { required: true })} />
            <input type="hidden" {...register("ai_tools")} />
            {errors.ai_stack && <p className="text-red-400 text-xs mt-1">{errors.ai_stack.message}</p>}
          </div>

          <div>
            <label className="block text-xs uppercase font-semibold text-gray-400 mb-1 mt-6" htmlFor="ai_methodology">
              {t("Méthodologie IA*")}
            </label>
            <textarea
              {...register("ai_methodology", { required: true })}
              id="ai_methodology"
              rows={3}
              className="w-full rounded-md border border-gray-700 bg-gray-800 py-2 px-3 text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              placeholder={t("Workflow, étapes, prompts...")}
            />
            {errors.ai_methodology && <p className="text-red-400 text-xs mt-1">{errors.ai_methodology.message}</p>}
          </div>
        </div>
      </fieldset>
    </>
  );
}

export default Technology;