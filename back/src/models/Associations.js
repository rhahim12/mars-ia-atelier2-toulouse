const applyAssociations = (models) => {
  const {
    User,
    DirectorProfil,
    Film,
    ComiteList,
    ComiteListItem,
    FilmAssignment,
    Comments,
    Annotation,
    FilmRating,
    ModificationRequest,
  } = models;

  if (User && DirectorProfil) {
    User.hasOne(DirectorProfil, { foreignKey: 'user_id' });
    DirectorProfil.belongsTo(User, { foreignKey: 'user_id' });
  }

  // Associations pour Film
  if (User && Film) {
    // Un utilisateur peut avoir plusieurs films
    User.hasMany(Film, { foreignKey: 'user_id', as: 'films' });
    // Un film appartient à un utilisateur
    Film.belongsTo(User, { foreignKey: 'user_id', as: 'director' });
  }

  if (DirectorProfil && Film) {
    // Un directeur peut avoir plusieurs films
    DirectorProfil.hasMany(Film, { foreignKey: 'director_id', as: 'films' });
    // Un film appartient à un directeur
    Film.belongsTo(DirectorProfil, { foreignKey: 'director_id', as: 'directorProfile' });
  }

  if (User && ComiteList) {
    User.hasMany(ComiteList, { foreignKey: 'user_id', as: 'comiteLists' });
    ComiteList.belongsTo(User, { foreignKey: 'user_id', as: 'comiteMember' });
  }

  if (ComiteList && ComiteListItem) {
    ComiteList.hasMany(ComiteListItem, { foreignKey: 'list_id', as: 'items' });
    ComiteListItem.belongsTo(ComiteList, { foreignKey: 'list_id', as: 'list' });
  }

  if (Film && ComiteListItem) {
    Film.hasMany(ComiteListItem, { foreignKey: 'film_id', as: 'comiteListItems' });
    ComiteListItem.belongsTo(Film, { foreignKey: 'film_id', as: 'film' });
  }

  if (User && ComiteListItem) {
    User.hasMany(ComiteListItem, {
      foreignKey: 'comite_member_id',
      as: 'comiteListItems',
    });
    ComiteListItem.belongsTo(User, {
      foreignKey: 'comite_member_id',
      as: 'comiteMember',
    });
  }

  if (FilmAssignment && User) {
    User.hasMany(FilmAssignment, {
      foreignKey: 'comite_member_id',
      as: 'filmAssignments',
    });
    FilmAssignment.belongsTo(User, {
      foreignKey: 'comite_member_id',
      as: 'comiteMember',
    });
  }

  if (FilmAssignment && Film) {
    Film.hasMany(FilmAssignment, { foreignKey: 'film_id', as: 'filmAssignments' });
    FilmAssignment.belongsTo(Film, { foreignKey: 'film_id', as: 'film' });
  }

  if (Film && Comments) {
    Film.hasMany(Comments, { foreignKey: 'film_id', as: 'comments' });
    Comments.belongsTo(Film, { foreignKey: 'film_id', as: 'film' });
  }

  if (User && Comments) {
    User.hasMany(Comments, { foreignKey: 'jury_user_id', as: 'comments' });
    Comments.belongsTo(User, { foreignKey: 'jury_user_id', as: 'juryUser' });
  }

  if (Film && Annotation) {
    Film.hasMany(Annotation, { foreignKey: 'film_id', as: 'annotations' });
    Annotation.belongsTo(Film, { foreignKey: 'film_id', as: 'film' });
  }

  if (User && Annotation) {
    User.hasMany(Annotation, { foreignKey: 'comite_member_id', as: 'annotations' });
    Annotation.belongsTo(User, { foreignKey: 'comite_member_id', as: 'comiteMember' });
  }

  if (Film && FilmRating) {
    Film.hasMany(FilmRating, { foreignKey: 'film_id', as: 'ratings' });
    FilmRating.belongsTo(Film, { foreignKey: 'film_id', as: 'film' });
  }

  if (User && FilmRating) {
    User.hasMany(FilmRating, { foreignKey: 'comite_member_id', as: 'ratings' });
    FilmRating.belongsTo(User, { foreignKey: 'comite_member_id', as: 'comiteMember' });
  }

  if (Film && ModificationRequest) {
    Film.hasMany(ModificationRequest, { foreignKey: 'entity_id', as: 'modificationRequests' });
    ModificationRequest.belongsTo(Film, { foreignKey: 'entity_id', as: 'film' });
  }

  if (User && ModificationRequest) {
    User.hasMany(ModificationRequest, {
      foreignKey: 'requester_user_id',
      as: 'requestedModifications',
    });
    ModificationRequest.belongsTo(User, {
      foreignKey: 'requester_user_id',
      as: 'requester',
    });
  }
};

export default applyAssociations;
