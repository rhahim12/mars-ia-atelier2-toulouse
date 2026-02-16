import { DataTypes } from 'sequelize';

const createModificationRequest = (sequelize) => {
  const ModificationRequest = sequelize.define(
    'ModificationRequest',
    {
      entity_type: {
        type: DataTypes.ENUM('FILM'),
        allowNull: false,
      },
      entity_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      requester_user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM('PENDING', 'APPROVED', 'REJECTED'),
        allowNull: false,
        defaultValue: 'PENDING',
      },
      requested_payload: {
        type: DataTypes.TEXT('long'),
        allowNull: false,
      },
      rejection_reason: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      reviewed_by_user_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      reviewed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: 'modification_requests',
      timestamps: true,
      underscored: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return ModificationRequest;
};

export default createModificationRequest;
