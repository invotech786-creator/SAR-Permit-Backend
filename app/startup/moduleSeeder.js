import Module from '../models/Module.js';

const modules = [
  {
    key: 'user-management',
    nameAr: 'إدارة المستخدمين',
    nameEn: 'User Management',
    descriptionAr: 'إدارة العمليات المتعلقة بالمستخدمين',
    descriptionEn: 'Manage user-related operations',
    order: 1
  },
  {
    key: 'company-management',
    nameAr: 'إدارة الشركات',
    nameEn: 'Company Management',
    descriptionAr: 'إدارة معلومات الشركة والإعدادات والبيانات التنظيمية',
    descriptionEn: 'Manage company information, settings, and organizational data',
    order: 2
  },
  {
    key: 'role-management',
    nameAr: 'إدارة الأدوار',
    nameEn: 'Role Management',
    descriptionAr: 'إنشاء وتكوين أدوار المستخدمين وصلاحياتهم',
    descriptionEn: 'Create and configure user roles and their permissions',
    order: 4
  },
  {
    key: 'settings-management',
    nameAr: 'إدارة الإعدادات',
    nameEn: 'Settings Management',
    descriptionAr: 'تكوين إعدادات النظام وتفضيلات التطبيق',
    descriptionEn: 'Configure system settings and application preferences',
    order: 5
  },
  {
    key: 'export-management',
    nameAr: 'إدارة التصدير',
    nameEn: 'Export Management',
    descriptionAr: 'التعامل مع تصدير البيانات وإنشاء التقارير والعمليات المتعلقة بالتصدير',
    descriptionEn: 'Handle data export, report generation, and export-related operations',
    order: 6
  },
  {
    key: 'department-management',
    nameAr: 'إدارة الإدارات',
    nameEn: 'Departments Management',
    descriptionAr: 'التعامل مع الإدارات والعمليات المتعلقة بها',
    descriptionEn: 'Handle the department and operations related to them',
    order: 7
  },
  {
    key: 'departmentSequence-management',
    nameAr: 'إدارة تسلسل الإدارات',
    nameEn: 'Departments Sequence Management',
    descriptionAr: 'التعامل مع تسلسل الإدارات',
    descriptionEn: 'Handle the department sequence',
    order: 8
  },
];

export const seedModules = async () => {
  try {
    console.log('Seeding modules...');
    
    for (const moduleData of modules) {
      const existingModule = await Module.findOne({ key: moduleData.key });
      
      if (!existingModule) {
        await Module.create(moduleData);
        console.log(`Created module: ${moduleData.key}`);
      } else {
        // Update existing module with new data
        await Module.findOneAndUpdate(
          { key: moduleData.key },
          moduleData,
          { new: true }
        );
        console.log(`Updated module: ${moduleData.key}`);
      }
    }
    
    console.log('Modules seeding completed successfully');
  } catch (error) {
    console.error('Error seeding modules:', error);
    throw error;
  }
};