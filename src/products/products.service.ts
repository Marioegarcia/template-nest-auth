import { BadRequestException, Injectable, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';
import {validate as isUUID} from 'uuid'
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { PaginationDto } from 'src/common/dtos/pagination.dto';
import { ProductImage } from './entities';
import { User } from 'src/auth/entities/user.entity';

@Injectable()
export class ProductsService {

  private readonly logger = new Logger('ProductService')

  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(ProductImage)
    private readonly productImageRepository: Repository<ProductImage>,
    private readonly dataSource: DataSource,
  ) {}

  async create(createProductDto: CreateProductDto,user:User) {
    try {
      const {images = [],...productDetails } = createProductDto;
      const product = this.productRepository.create({
        ...productDetails,
        user:user,
        images:images.map(imageUrl => this.productImageRepository.create({url:imageUrl}))
      })

      

      await this.productRepository.save(product)

      return {...product, images};

    } catch (error) {
      this.handleDBExceptions(error)
    }
  }

  async findAll(paginationDto:PaginationDto) {
    const { limit = 10 , offset = 0 } = paginationDto
    // const products = await this.productRepository.find({
    //   take:limit,
    //   skip:offset,
    //   relations:{
    //     images:true,
    //     user:true
    //   }
    // })
    // Sin todos los campos de user
    const queryBuilder = this.productRepository.createQueryBuilder('product');
    const products = await queryBuilder
        .leftJoinAndSelect('product.images', 'images') // Cargar imágenes
        .leftJoinAndSelect('product.user', 'user')     // Cargar usuario
        
        // 💡 Limitar los campos de 'user' a solo lo esencial
        .select([
            // Campos de Product
            'product.id', 'product.title', 'product.price', 'product.slug', 'product.stock', 
            'product.sizes', 'product.gender', 'product.tags', 'product.description',
            
            // Campos de User (limitados)
            'user.id', 
            'user.email', 
            'user.fullName',
            
            // Campos de Images
            'images.url', 'images.id' // Necesitas el ID para mapear las URLs después
        ])
        .take(limit)
        .skip(offset)
        .getMany();



    return products.map( product => ({
      ...product,
      images: product.images?.map(img => img.url) ?? []
    }))
  }

  async findOne( term: string ) {

    let product: Product | null;

    if ( isUUID(term) ) {
      product = await this.productRepository.findOneBy({ id: term });
    } else {
      const queryBuilder = this.productRepository.createQueryBuilder('prod'); 
      product = await queryBuilder
        .where('UPPER(title) =:title or slug =:slug', {
          title: term.toUpperCase(),
          slug: term.toLowerCase(),
        })
        .leftJoinAndSelect('prod.images','prodImages')
        .getOne();
    }


    if ( !product ) 
      throw new NotFoundException(`Product with ${ term } not found`);

    return product;
  }

  async findOnePlain( term: string ) {
    const { images = [], ...rest } = await this.findOne( term );
    return {
      ...rest,
      images: images.map( image => image.url )
    }
  }

  async update( id: string, updateProductDto: UpdateProductDto,user:User ) {

    const { images, ...toUpdate } = updateProductDto;


    const product = await this.productRepository.preload({ id, ...toUpdate });

    if ( !product ) throw new NotFoundException(`Product with id: ${ id } not found`);

    // Create query runner
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {

      if( images ) {
        await queryRunner.manager.delete( ProductImage, { product: { id } });

        product.images = images.map( 
          image => this.productImageRepository.create({ url: image }) 
        )
      }
      
      product.user = user;
      // await this.productRepository.save( product );
      await queryRunner.manager.save( product );

      await queryRunner.commitTransaction();
      await queryRunner.release();

      return this.findOnePlain( id );
      
    } catch (error) {

      await queryRunner.rollbackTransaction();
      await queryRunner.release();
      this.handleDBExceptions(error);
    }

  }

  
  
  async remove(id: string) {
    const product = await this.findOne( id );
    await this.productRepository.remove( product );
    
  }



  private handleDBExceptions( error: any ) {

    if ( error.code === '23505' )
      throw new BadRequestException(error.detail);
    
    this.logger.error(error)
    // console.log(error)
    throw new InternalServerErrorException('Unexpected error, check server logs');

  }

 

  async deleteAllProducts() {
    const query = this.productRepository.createQueryBuilder('product');
    try {
      return await query
        .delete()
        .where({})
        .execute();
    } catch (error) {
      this.handleDBExceptions(error);
    }

  }

}
