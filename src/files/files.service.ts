import { BadRequestException, Injectable } from '@nestjs/common';
import { existsSync } from 'fs';
import { join } from 'path';


@Injectable()
export class FilesService {
  
  getStaticProductImage(imageName:string){

//     ## ¿Por qué `process.cwd()` en lugar de `__dirname`?

// - `__dirname` → `/ruta/proyecto/dist/files` (carpeta compilada)
// - `process.cwd()` → `/ruta/proyecto` (raíz del proyecto)
    
    // const path = join(__dirname,'../../static/products',imageName)
 const path = join(process.cwd(), 'static/products', imageName);

  
   
    
    if (!existsSync(path)) {
      console.log('no existe');
      
      throw new BadRequestException(`No product found with image ${imageName}`)
    }
 

    return path;

  }
}
