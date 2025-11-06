import { Exclude } from "class-transformer";
import { Product } from "src/products/entities";
import { BeforeInsert, BeforeUpdate, Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";


@Entity('users')
export class User {
    
    @PrimaryGeneratedColumn('uuid')
    id:string;

    @Column('text', {
        unique: true,
    })
    email:string;

    @Column('text',{
        select:false
    })
    password:string;

    @Column('text')
    fullName:string;

    @Column('bool', {
        default: true,
    })
    isActive:boolean;

    @Column('text', {
        array: true,
        default: ['user'],
    })
    roles:string[];


    @OneToMany(
        () => Product,
        (product) => product.user
    )
    product:Product;


    @Column('text', {
        nullable: true, // Puede ser nulo si el usuario no tiene una sesión activa con refresh token
        default: null,
    })
    @Exclude({ toPlainOnly: true }) // No exponer este dato sensible
    currentRefreshTokenIdentifier: string; // <-- Nuevo campo para el Refresh Token

    @BeforeInsert()
    checkFieldsBeforeInsert(){
        this.email = this.email.toLowerCase().trim()
    }

    @BeforeUpdate()
    checkFieldsBeforeUpdate(){
        this.checkFieldsBeforeInsert()
    }

}
