import { ProductEntity } from 'src/product/entities/product.entity';
import { UserEntity } from 'src/user/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class CartEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => UserEntity, (user) => user.cart, { onDelete: 'CASCADE' })
  user: UserEntity;

  @ManyToOne(() => ProductEntity, { eager: true, onDelete: 'CASCADE' })
  product: ProductEntity;

  @Column()
  quantity: number;

  @CreateDateColumn()
  create_at: Date;

  @DeleteDateColumn()
  delete_at: Date;

  @UpdateDateColumn()
  update_at: Date;
}
