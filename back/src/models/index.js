import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Sequelize } from 'sequelize';

import createAnnotation from './Annotation.js';
import createAsset from './Asset.js';
import applyAssociations from './Associations.js';
import createComments from './Comments.js';
import createCollaborator from './Collaborator.js';
import createComiteList from './ComiteList.js';
import createComiteListItem from './ComiteListItem.js';
import createDirectorProfil from './DirectorProfil.js';
import createFilm from './Film.js';
import createFilmAssignment from './FilmAssignment.js';
import createFilmRating from './FilmRating.js';
import createJuryProfile from './JuryProfile.js';
import createModificationRequest from './ModificationRequest.js';
import createNewsletter from './Newsletter.js';
import createNotification from './Notifications.js';
import createPartner from './Partner.js';
import createPlaylist from './Playlist.js';
import createPrices from './Prices.js';
import createSelectionPeriod from './SelectionPeriod.js';
import createUser from './User.js';


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const env = process.env.NODE_ENV || 'development';
const configPath = path.resolve(__dirname, '../../config/config.json');
const configFile = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
const config = { ...(configFile[env] || {}) };

const envOverrides = {
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : undefined,
  dialect: process.env.DB_DIALECT,
};

Object.entries(envOverrides).forEach(([key, value]) => {
  if (value !== undefined && value !== '') {
    config[key] = value;
  }
});

let sequelize;
if (config.use_env_variable) {
  sequelize = new Sequelize(process.env[config.use_env_variable], config);
} else {
  sequelize = new Sequelize(config.database, config.username, config.password, config);
}

const Annotation = createAnnotation(sequelize);
const Asset = createAsset(sequelize);
const Collaborator = createCollaborator(sequelize);
const ComiteList = createComiteList(sequelize);
const ComiteListItem = createComiteListItem(sequelize);
const Comments = createComments(sequelize);
const DirectorProfil = createDirectorProfil(sequelize);
const Film = createFilm(sequelize);
const FilmAssignment = createFilmAssignment(sequelize);
const FilmRating = createFilmRating(sequelize);
const JuryProfile = createJuryProfile(sequelize);
const ModificationRequest = createModificationRequest(sequelize);
const Newsletter = createNewsletter(sequelize);
const Notification = createNotification(sequelize);
const Partner = createPartner(sequelize);
const Playlist = createPlaylist(sequelize);
const Prices = createPrices(sequelize);
const SelectionPeriod = createSelectionPeriod(sequelize);
const User = createUser(sequelize);

const db = {
  sequelize,
  Sequelize,
  Annotation,
  Asset,
  ComiteList,
  ComiteListItem,
  Collaborator,
  Comments,
  DirectorProfil,
  Film,
  FilmAssignment,
  FilmRating,
  JuryProfile,
  ModificationRequest,
  Newsletter,
  Notification,
  Partner,
  Playlist,
  Prices,
  SelectionPeriod,
  User,
};

applyAssociations(db);

export {
  sequelize,
  Sequelize,
  Annotation,
  Asset,
  ComiteList,
  ComiteListItem,
  Collaborator,
  Comments,
  DirectorProfil,
  Film,
  FilmAssignment,
  FilmRating,
  JuryProfile,
  ModificationRequest,
  Newsletter,
  Notification,
  Partner,
  Playlist,
  Prices,
  SelectionPeriod,
  User,
};

export default db;
