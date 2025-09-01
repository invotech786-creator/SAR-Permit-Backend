import Location from '../models/Location.js';

const locationData = [
    {
        nameAr: 'عرفة1',
        nameEn: 'ARAFAT1',
        isActive: true
    },
    {
        nameAr: 'عرفة2',
        nameEn: 'ARAFAT2',
        isActive: true
    },
    {
        nameAr: 'عرفة3',
        nameEn: 'ARAFAT3',
        isActive: true
    },
    {
        nameAr: 'مزدلفة1',
        nameEn: 'MUZDALEFAH1',
        isActive: true
    },
    {
        nameAr: 'مزدلفة2',
        nameEn: 'MUZDALEFAH2',
        isActive: true
    },
    {
        nameAr: 'مزدلفة3',
        nameEn: 'MUZDALEFAH3',
        isActive: true
    },
    {
        nameAr: 'منى1',
        nameEn: 'MENA1',
        isActive: true
    },
    {
        nameAr: 'منى2',
        nameEn: 'MENA2',
        isActive: true
    },
    {
        nameAr: 'منى3',
        nameEn: 'MENA3',
        isActive: true
    }
];

export const seedLocations = async () => {
    try {
        const existingCount = await Location.countDocuments();
        if (existingCount === 0) {
            await Location.insertMany(locationData);
            console.log(`Successfully seeded ${locationData.length} locations`);
        } else {
            console.log('Locations already exist, skipping seeding');
        }
    } catch (error) {
        console.error('Error seeding locations:', error);
    }
};