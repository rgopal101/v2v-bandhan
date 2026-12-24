import { query } from '../db.js';
export const optionTypes = {
 employed_in:['Employed In'], religion: ['Religion'], caste: ['Caste'], education_level: ['EDUCATION_LEVEL', 'Education Level'], course_degree: ['COURSE_DEGREE', 'Course Degree', 'Education'], course_category: ['COURSE_CATEGORY', 'Course Category'], education_status: ['EDUCATION_STATUS', 'Education Status'], passing_year: ['PASSING_YEAR', 'Passing Year'], university: ['UNIVERSITY_BOARD', 'University Board'], occupation_type: ['OCCUPATION_TYPE', 'Occupation Type'], varna: ['VARNA', 'Varna'], muslim_sect: ['MUSLIM_SECT', 'Muslim Sect'], sikh_sect: ['SIKH_SECT', 'Sikh Sect'], jain_sect: ['JAIN_SECT', 'Jain Sect'], christian_denomination: ['CHRISTIAN_DENOMINATION', 'Christian Denomination'], buddhist_sect: ['BUDDHIST_SECT', 'Buddhist Sect']
};
export async function memberOptions() {
 const names = Object.values(optionTypes).flat();
 const rows = await query(`SELECT t.id,t.name,t.idc,p.name AS tag_type FROM tbl_tags t JOIN tbl_tags p ON p.id=t.idtp WHERE t.del=0 AND p.del=0 AND TRIM(t.name)<>'' AND p.name IN (${names.map(() => '?').join(',')}) ORDER BY t.ord,t.id`, names);
 return Object.fromEntries(Object.entries(optionTypes).map(([key, types]) => {
  const seen=new Set();
  return [key, rows.filter(row => types.some(type => type.toLowerCase()===row.tag_type.toLowerCase())).filter(row => { const label=row.name.trim().toLowerCase(); if(seen.has(label)) return false; seen.add(label); return true; }).map(({id,name,idc})=>({id,name:name.trim(),idc}))];
 }));
}
