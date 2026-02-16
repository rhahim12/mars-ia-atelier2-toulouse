import { DataTypes } from 'sequelize';

const createCollaborator = (sequelize) => {
  const Collaborator = sequelize.define(
    'Collaborator',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      film_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      civility: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      fullname: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      profession: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      phone: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      tableName: 'collaborators',
      timestamps: false,
    }
  );

  return Collaborator;
};

export default createCollaborator;
