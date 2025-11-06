// orm.config.ts

import { DataSource, DataSourceOptions } from 'typeorm';
import * as dotenv from 'dotenv';
import { Product } from './src/products/entities/product.entity'; // Asegura la ruta correcta
import { ProductImage } from './src/products/entities/product-image.entity'; // Asegura la ruta correcta

dotenv.config(); // Carga las variables de entorno

const config: DataSourceOptions = {
  type: 'postgres',
  host: process.env.DB_HOST,
  port: +process.env.DB_PORT!,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  
  // Archivos de entidades a buscar
  entities: [Product, ProductImage], 
  
  // Directorio donde se guardarán las migraciones
  migrations: ['./src/migration/*.ts'], 
  
  // NUNCA uses synchronize: true aquí si tienes datos importantes
  synchronize: false, 
};

const dataSource = new DataSource(config);
export default dataSource;