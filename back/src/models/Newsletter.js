import { DataTypes } from 'sequelize';

const createNewsletter = (sequelize) => {
  const Newsletter = sequelize.define(
    'Newsletter',
    {
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate :{
          isEmail :true
        }
      },
      language_pref: {
        type: DataTypes.ENUM('fr', 'en'),
        allowNull: false,
        defaultValue: 'en',
      },
      consent_at: {
        type: DataTypes.DATE,
        allowNull: false,
        
      },
    },
    {
      timestamps: false,
    }
  );

  return Newsletter;
};

export default createNewsletter;
