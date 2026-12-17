import sequelize from "./database.js";
import { DataTypes } from "sequelize";

const Subscription = sequelize.define("Subscription", {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [1, 255],
    },
  },
  amount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      isInt: true,
      min: 1,
      max: 100000000,
    },
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
    },
  },
  interval: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isIn: [["monthly", "yearly"]],
    },
  },
  nextPayment: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    validate: {
      isDate: {
        msg: "Bitte ein gültiges Datum eingeben.",
      },
    },
  },
  active: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  },
});

export default Subscription;
