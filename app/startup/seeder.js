import { seedAdmin, seedSuperAdmin, seedDummyUsers } from "./userSeeder.js";
import { seedRoles } from "./roleSeeder.js";
import { seedLocations } from "./locationSeeder.js";
import { seedCompanies } from "./companySeeder.js";
import { seedModules } from "./moduleSeeder.js";
import { seedPermissions } from "./permissionSeeder.js";
import connectDB from "../data-db/connection.js";
import SettingSeeder from "./settingSeeder.js";
import { seedDepartments } from "./departmentSeeder.js";
import { seedJobTitles } from "./jobTitleSeeder.js";


// Main seeder function
const runSeeder = async () => {
  try {
    console.log('Starting database seeding...');
    
    await connectDB();

    // Seed base data first
    await seedModules();
    await seedPermissions();
    
    await seedRoles();
    await seedLocations();
    await seedCompanies();
    
    await seedSuperAdmin();
    await seedAdmin();
    await seedDummyUsers();

    await seedDepartments();
    await seedJobTitles();
    
    SettingSeeder.seed()
      .then(() => {
        console.log('Seeder completed.');
      })
      .catch((error) => {
        console.error('Seeder failed:', error);
      });

    console.log('Database seeding completed successfully');
  } catch (error) {
    console.error('Error running seeder:', error);
  }
};

export { runSeeder, seedRoles, seedSuperAdmin, seedAdmin, seedDummyUsers, seedLocations, seedCompanies, seedModules, seedPermissions };