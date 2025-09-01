import Setting from '../models/Setting.js';

const settingsData = [
    {
        key: 'show_en_field_in_company',
        nameAr: 'إظهار الحقول الإنجليزية في الشركات',
        nameEn: 'Show English Fields in Company module',
        value: true,
        type: 'boolean',
        descriptionEn: 'Controls whether English fields are displayed in Company forms and views',
        descriptionAr: 'يحدد ما إذا كان سيتم عرض الحقول الإنجليزية في نماذج وعروض الشركات',
        category: 'localization',
        isActive: true
    },
    {
        key: 'show_en_field_in_location',
        nameAr: 'إظهار الحقول الإنجليزية في موديول المواقع',
        nameEn: 'Show English Fields in Location module',
        value: true,
        type: 'boolean',
        descriptionEn: 'Controls whether English fields are displayed in Location forms and views',
        descriptionAr: 'يحدد ما إذا كان سيتم عرض الحقول الإنجليزية في نماذج وعروض المواقع',
        category: 'localization',
        isActive: true
    },
    {
        key: 'show_en_field_in_meeting',
        nameAr: 'إظهار الحقول الإنجليزية في موديول الاجتماعات',
        nameEn: 'Show English Fields in Meeting module',
        value: true,
        type: 'boolean',
        descriptionEn: 'Controls whether English fields are displayed in Meeting forms and views',
        descriptionAr: 'يحدد ما إذا كان سيتم عرض الحقول الإنجليزية في نماذج وعروض الاجتماعات',
        category: 'localization',
        isActive: true
    },
    {
        key: 'show_en_field_in_role',
        nameAr: 'إظهار الحقول الإنجليزية في موديول الأدوار',
        nameEn: 'Show English Fields in Role module',
        value: true,
        type: 'boolean',
        descriptionEn: 'Controls whether English fields are displayed in Role forms and views',
        descriptionAr: 'يحدد ما إذا كان سيتم عرض الحقول الإنجليزية في نماذج وعروض الأدوار',
        category: 'localization',
        isActive: true
    },
    {
        key: 'show_en_field_in_setting',
        nameAr: 'إظهار الحقول الإنجليزية في موديول الإعدادات',
        nameEn: 'Show English Fields in Setting module',
        value: true,
        type: 'boolean',
        descriptionEn: 'Controls whether English fields are displayed in Setting forms and views',
        descriptionAr: 'يحدد ما إذا كان سيتم عرض الحقول الإنجليزية في نماذج وعروض الإعدادات',
        category: 'localization',
        isActive: true
    },
    {
        key: 'show_en_field_in_user',
        nameAr: 'إظهار الحقول الإنجليزية في موديول المستخدمين',
        nameEn: 'Show English Fields in User module',
        value: true,
        type: 'boolean',
        descriptionEn: 'Controls whether English fields are displayed in User forms and views',
        descriptionAr: 'يحدد ما إذا كان سيتم عرض الحقول الإنجليزية في نماذج وعروض المستخدمين',
        category: 'localization',
        isActive: true
    },
    {
        key: 'show_en_field_in_report',
        nameAr: 'إظهار الحقول الإنجليزية في موديول التقارير',
        nameEn: 'Show English Fields in Report module',
        value: true,
        type: 'boolean',
        descriptionEn: 'Controls whether English fields are displayed in timetable forms and views',
        descriptionAr: 'يحدد ما إذا كان سيتم عرض الحقول الإنجليزية في نماذج وعروض التقارير',
        category: 'localization',
        isActive: true
    },
    {
        key: 'token_expiry_time',
        nameAr: 'مدة صلاحية تسجيل الدخول',
        nameEn: 'Login expiry time',
        value: 30,
        type: 'number',
        descriptionEn: 'Select the time for user login to expire when no activity',
        descriptionAr: 'حدد الوقت لانتهاء صلاحية تسجيل دخول المستخدم في حالة عدم النشاط',
        category: 'authentication',
        isActive: true
    },
];

export default class SettingSeeder {
    static async seed() {
        try {
            console.log('Starting setting seeder...');

            // Insert or update settings
            for (const settingData of settingsData) {
                const existingSetting = await Setting.findOne({ key: settingData.key });
                if (existingSetting) {
                    console.log(`✓ Setting already exists: ${settingData.key}`);
                    continue;

                }
                const newSetting = new Setting(settingData);
                await newSetting.save();
                console.log(`✓ Created setting: ${settingData.key}`);
            }
            console.log('✓ Setting seeder completed successfully!');
        } catch (error) {
            console.error('✗ Error in setting seeder:', error.message);
            throw error;
        }
    }
}