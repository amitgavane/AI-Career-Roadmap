import SkillTaxonomy from '../models/SkillTaxonomy.js';
import JobRole from '../models/JobRole.js';
import { initialSkills } from '../../seed/taxonomyData.js';
import { initialJobRoles } from '../../seed/jobRolesData.js';

/**
 * Automatically seeds SkillTaxonomy and JobRoles if database is empty on server boot
 */
export const ensureDatabaseSeeded = async () => {
  try {
    const skillCount = await SkillTaxonomy.countDocuments();
    const roleCount = await JobRole.countDocuments();

    if (skillCount > 0 && roleCount > 0) {
      console.log(`[Database Seed] Taxonomy verified: ${skillCount} skills, ${roleCount} roles.`);
      return;
    }

    console.log('[Database Seed] Empty or incomplete taxonomy detected. Auto-seeding database...');

    if (skillCount === 0) {
      console.log(`[Database Seed] Seeding ${initialSkills.length} canonical skills...`);
      await SkillTaxonomy.insertMany(initialSkills);
    }

    if (roleCount === 0) {
      const allSkills = await SkillTaxonomy.find({}).lean();
      const skillMap = new Map();
      allSkills.forEach((skill) => {
        skillMap.set(skill.canonicalName.toLowerCase(), skill._id);
      });

      const enrichedRoles = initialJobRoles.map((role) => {
        const requiredSkills = role.requiredSkills.map((reqSkill) => ({
          ...reqSkill,
          skillId: skillMap.get(reqSkill.canonicalName.toLowerCase()) || null,
        }));

        const optionalSkills = role.optionalSkills.map((optSkill) => ({
          ...optSkill,
          skillId: skillMap.get(optSkill.canonicalName.toLowerCase()) || null,
        }));

        return {
          ...role,
          requiredSkills,
          optionalSkills,
        };
      });

      console.log(`[Database Seed] Seeding ${enrichedRoles.length} standard job roles...`);
      await JobRole.insertMany(enrichedRoles);
    }

    const finalSkillCount = await SkillTaxonomy.countDocuments();
    const finalRoleCount = await JobRole.countDocuments();
    console.log(`[Database Seed] Auto-seeding completed: ${finalSkillCount} skills, ${finalRoleCount} job roles ready.`);
  } catch (error) {
    console.error(`[Database Seed Warning] Auto-seeding encountered an issue: ${error.message}`);
  }
};
