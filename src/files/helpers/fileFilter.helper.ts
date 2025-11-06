import { BadRequestException } from "@nestjs/common";

export const fileFilter = (
    req: Express.Request, 
    file: Express.Multer.File, 
    callback: Function
) => {

    
    if (!file) {
        return callback(new BadRequestException('File is empty'), false);
    }

     const validMimeTypes = ['image/jpg', 'image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    
    if (!validMimeTypes.includes(file.mimetype)) {
        return callback(
            new Error(`Invalid file type. Accepted types: ${validMimeTypes.join(', ')}`), 
            false
        );
    }

 

    callback(null, true);
}