import Company from '../models/Company.js';

const companyData = [
    {
        nameAr: 'الشركة الأولى',
        nameEn: 'Company 1',
        phone: '+966501111111',
        email: 'contact@company1.com',
        address: 'Test Address 1',
        address_ar: 'العنوان التجريبي الأول',
        isActive: true
    },
    {
        nameAr: 'الشركة الثانية',
        nameEn: 'Company 2',
        phone: '+966502222222',
        email: 'contact@company2.com',
        address: 'Test Address 2',
        address_ar: 'العنوان التجريبي الثاني',
        isActive: true
    }
];

export const seedCompanies = async () => {
    try {
        const existingCount = await Company.countDocuments();
        if (existingCount === 0) {
            await Company.insertMany(companyData);
            console.log(`Successfully seeded ${companyData.length} companies`);
        } else {
            console.log('Companies already exist, skipping seeding');
        }
    } catch (error) {
        console.error('Error seeding companies:', error);
    }
};