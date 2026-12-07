import { Sequelize } from 'sequelize';
import pg from 'pg';

const hostname = 'localhost';
const username = 'postgres';
const password = 'Diego2706';
const database = 'proyecto_pw_db';
const port = 5432;
const dialect = 'postgres';

const sequelize = new Sequelize(database, username, password, {
  host: hostname,
  port,
  dialect,
  dialectModule: pg
})


export default sequelize;