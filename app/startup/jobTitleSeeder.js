import JobTitle from '../models/JobTitle.js';

const jobTitles = [
    {
        nameEn: 'Software Developer',
        nameAr: 'مطور برمجيات',
        description: 'Responsible for developing and maintaining software applications',
        isActive: true
    },
    {
        nameEn: 'Project Manager',
        nameAr: 'مدير مشروع',
        description: 'Manages project timelines, resources, and deliverables',
        isActive: true
    },
    {
        nameEn: 'System Administrator',
        nameAr: 'مدير نظم',
        description: 'Manages and maintains IT infrastructure and systems',
        isActive: true
    },
    {
        nameEn: 'Business Analyst',
        nameAr: 'محلل أعمال',
        description: 'Analyzes business processes and requirements',
        isActive: true
    },
    {
        nameEn: 'Quality Assurance Engineer',
        nameAr: 'مهندس ضمان الجودة',
        description: 'Tests software applications and ensures quality standards',
        isActive: true
    },
    {
        nameEn: 'Database Administrator',
        nameAr: 'مدير قاعدة البيانات',
        description: 'Manages database systems and ensures data integrity',
        isActive: true
    },
    {
        nameEn: 'UI/UX Designer',
        nameAr: 'مصمم واجهات المستخدم',
        description: 'Designs user interfaces and user experiences',
        isActive: true
    },
    {
        nameEn: 'DevOps Engineer',
        nameAr: 'مهندس DevOps',
        description: 'Manages deployment pipelines and infrastructure automation',
        isActive: true
    }
];

export const seedJobTitles = async () => {
    try {
        console.log('Seeding job titles...');
        
        // Check if job titles already exist
        const existingJobTitlesCount = await JobTitle.countDocuments();
        
        if (existingJobTitlesCount > 0) {
            console.log(`Job titles already exist (${existingJobTitlesCount} records). Skipping seeding.`);
            return;
        }

        // Create job titles
        const createdJobTitles = await JobTitle.insertMany(jobTitles);
        
        console.log(`Successfully seeded ${createdJobTitles.length} job titles`);
        
        return createdJobTitles;
    } catch (error) {
        console.error('Error seeding job titles:', error);
        throw error;
    }
};

export default seedJobTitles;