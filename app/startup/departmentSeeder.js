import Department from "../models/Department.js";
import DepartmentSequence from "../models/DepartmentSequence.js";

export const seedDepartments = async () => {
    try {

        const departments = [
            {
                nameEn: 'Crowed department',
                nameAr: 'إدارة الحشود',
            },
            {
                nameEn: 'Safety department',
                nameAr: 'إدارة السلامة',
            },
            {
                nameEn: 'Facilities department',
                nameAr: 'إدارة المرافق',
            },
            {
                nameEn: 'Industrial safety department',
                nameAr: 'إدارة الأمن الصناعي',
            },
        ];
        let sequence = 0;
        for (const departmentData of departments) {
            const existingDepartment = await Department.findOne({ nameEn: departmentData.nameEn });
            if (!existingDepartment) {
                const department = await Department.create(departmentData);
                sequence++;
                await DepartmentSequence.create({
                    departmentId: department._id,
                    sequence
                });
                console.log(`Department '${departmentData.nameEn}' created successfully`);
            }
        }
    } catch (error) {
        console.error('Error seeding departmentData:', error);
    }
};