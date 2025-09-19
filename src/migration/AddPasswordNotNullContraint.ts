import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPasswordNotNullConstraint implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Update dulu semua data password yang NULL dengan default hash password
    await queryRunner.query(`
            UPDATE user_entity
            SET password = '$2b$10$L2vxvAZUJ90/sdW7BLVz/O4DikLWYIskY9zhaGOYo61v4ur1xv4Va'
            WHERE password IS NULL
        `);

    // Setelah data aman, ubah kolom password jadi NOT NULL
    await queryRunner.query(`
            ALTER TABLE user_entity
            ALTER COLUMN password SET NOT NULL
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Kalau rollback, hapus constraint NOT NULL
    await queryRunner.query(`
            ALTER TABLE user_entity
            ALTER COLUMN password DROP NOT NULL
        `);
  }
}
