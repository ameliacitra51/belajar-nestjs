import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { UserEntity } from 'src/user/entities/user.entity';

@Entity()
export class AddressEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  recipient_name: string;

  @Column()
  phone_number: string;

  @Column()
  street: string;

  @Column()
  city: string;

  @Column()
  province: string;

  @Column()
  postalCode: string;

  @Column({ default: false })
  default_address: boolean;

  @ManyToOne(() => UserEntity, (user) => user.addresses)
  user: UserEntity;
}
