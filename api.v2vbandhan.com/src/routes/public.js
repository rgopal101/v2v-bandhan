import { Router } from 'express';
import { pageImageRoot } from '../utils/website-page-images.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query, pool } from '../db.js';
import { asyncHandler, fail, ok } from '../utils/http.js';
import { publicContent } from '../controllers/member-gallery.js';
import { list as galleryList } from '../models/member-gallery.js';

const router = Router();
router.get('/page-images/:filename',(req,res)=> {
 if(!/^[a-f0-9-]{36}\.webp$/.test(req.params.filename)) return fail(res,404,'Image not found');
 res.sendFile(req.params.filename,{root:pageImageRoot},error=>{if(error && !res.headersSent) fail(res,404,'Image not found');});
});
router.get('/member-images/:id/:filename',asyncHandler(publicContent));
const n = (v, d=0) => Number.isFinite(Number(v)) ? Number(v) : d;
const str = v => String(v ?? '').trim();
const pageArgs = req => {
  const page=Math.max(1,n(req.query.page,1)), limit=Math.min(50,Math.max(1,n(req.query.limit,12)));
  return {page,limit,offset:(page-1)*limit};
};
const tagRows = async idtp => query(
  'SELECT id,name,idtp,idc FROM tbl_tags WHERE del=0 AND idtp=? ORDER BY ord,name',[idtp]);
const label = (id, rows) => rows.find(x=>Number(x.id)===Number(id))?.name || null;
const ageExpr = "TIMESTAMPDIFF(YEAR,p.date_of_birth,CURDATE())";
const profileSelect = `
 SELECT p.id,p.first_name,p.last_name,p.date_of_birth,p.gender,p.profile_created_by,
 p.email,p.mobile_no,p.marital_status,p.mother_tongue,p.religion,p.caste,p.highest_education,
 p.employed_in,p.occupation,p.annual_income,p.family_income,p.father_name,p.mother_name,
 p.fathers_occupation,p.mothers_occupation,p.no_of_brothers,p.no_of_married_brothers,
 p.no_of_sisters,p.no_of_married_sisters,p.family_status,p.address,p.country_living_in,
 p.state_living_in,p.city_living_in,p.diet,p.smoking_habits,p.drinking_habits,p.height,p.weight,
 p.body_type,p.complexion,p.physical_status,p.dosh_type,p.about_profile,p.profile_photo,
 p.gallery_photos,p.photo_privacy,p.status,p.featured,${ageExpr} AS age,
 CONCAT_WS(' ',p.first_name,p.last_name) AS name,
 c.name AS country,s.name AS state,ct.name AS city,
 g.name AS gender_name,r.name AS religion_name,ca.name AS caste_name,
 mt.name AS mother_tongue_name,ed.name AS education_name,oc.name AS occupation_name,
 ms.name AS marital_status_name
 FROM tbl_member p
 LEFT JOIN tbl_country c ON c.id=p.country_living_in
 LEFT JOIN tbl_state s ON s.id=p.state_living_in
 LEFT JOIN tbl_city ct ON ct.id=CAST(p.city_living_in AS UNSIGNED)
 LEFT JOIN tbl_tags g ON g.id=CAST(p.gender AS UNSIGNED)
 LEFT JOIN tbl_tags r ON r.id=p.religion
 LEFT JOIN tbl_tags ca ON ca.id=p.caste
 LEFT JOIN tbl_tags mt ON mt.id=p.mother_tongue
 LEFT JOIN tbl_tags ed ON ed.id=p.highest_education
 LEFT JOIN tbl_tags oc ON oc.id=p.occupation
 LEFT JOIN tbl_tags ms ON ms.id=p.marital_status
 WHERE p.del=0 AND p.status='Active'`;
function profileCard(row) {
 return {
  id:row.id, name:row.name, age:row.age, dob:row.date_of_birth,
  gender:row.gender_name || row.gender, height:row.height, weight:row.weight,
  profile_photo:row.photo_privacy==='private'?null:row.profile_photo, photo_privacy:row.photo_privacy,
  occupation:row.occupation_name || row.occupation, education:row.education_name || row.highest_education,
  state:row.state, country:row.country, city:row.city || row.city_living_in,
  religion:row.religion_name || row.religion, caste:row.caste_name || row.caste,
  marital_status:row.marital_status_name || row.marital_status,
  mother_tongue:row.mother_tongue_name || row.mother_tongue,
  featured:Boolean(row.featured), verified:false, premium:false
 };
}
async function profilesList(req, res, where='') {
 const {page,limit,offset}=pageArgs(req);
 const [countRows]=await pool.query(`SELECT COUNT(*) AS total FROM tbl_member p WHERE p.del=0 AND p.status='Active' ${where}`, []);
 const total=Number(countRows[0]?.total||0);
 const rows=await query(`${profileSelect} ${where} ORDER BY p.featured DESC,p.created_at DESC LIMIT ? OFFSET ?`,[limit,offset]);
 const profiles=rows.map(profileCard);
 res.json({status:true,profiles,last_page:Math.max(1,Math.ceil(total/limit)),pagination:{current_page:page,total_pages:Math.max(1,Math.ceil(total/limit)),total_records:total,per_page:limit}});
}

// Reference data
router.get('/countries',asyncHandler(async(req,res)=>{
 const search=`%${str(req.query.search)}%`;
 const rows=await query('SELECT id,name,iso2,phonecode FROM tbl_country WHERE del=0 AND (country_status IS NULL OR country_status<>?) AND name LIKE ? ORDER BY name LIMIT 300',['Deleted',search]);
 ok(res,rows);
}));
router.get('/tags',asyncHandler(async(req,res)=>{
 const idtp=n(req.query.idtp);
 if(!idtp) return fail(res,400,'idtp is required');
 ok(res,await tagRows(idtp));
}));
router.get('/locations',asyncHandler(async(req,res)=>{
 const type=str(req.query.type);
 if(type==='state') {
  const country=n(req.query.country_id);
  return ok(res,await query('SELECT id,name,country_id FROM tbl_state WHERE (?=0 OR country_id=?) ORDER BY name',[country,country]));
 }
 if(type==='city') {
  const state=n(req.query.state_id);
  return ok(res,await query('SELECT id,name,state_id,country_id FROM tbl_city WHERE (?=0 OR state_id=?) ORDER BY name LIMIT 1500',[state,state]));
 }
 return fail(res,400,'type must be state or city');
}));
router.get('/filters',asyncHandler(async(req,res)=>{
 const [gender,religion,caste,marital_status,profession,education,profile_created_by]=await Promise.all([
  tagRows(602),tagRows(7),tagRows(6),tagRows(682),tagRows(294),tagRows(86),tagRows(562)
 ]);
 ok(res,{gender,religion,caste,marital_status,profession,education,profile_created_by,
  age_range:Array.from({length:43},(_,i)=>({id:i+18,name:String(i+18)}))});
}));

// Registration and member authentication
router.post('/register',asyncHandler(async(req,res)=>{
 const d=req.body||{};
 const first=str(d.first_name),last=str(d.last_name),mobile=str(d.mobile),email=str(d.email).toLowerCase();
 if(!first||!mobile||!email||!d.password) return fail(res,400,'First name, mobile, email and password are required');
 const existing=await query('SELECT id FROM tbl_register WHERE mobile=? OR email=? LIMIT 1',[mobile,email]);
 if(existing.length) return fail(res,409,'Mobile number or email already registered');
 const conn=await pool.getConnection();
 try {
  await conn.beginTransaction();
  const hash=await bcrypt.hash(String(d.password),12);
  const [r]=await conn.execute(`INSERT INTO tbl_register
   (profile_created_by,gender,first_name,last_name,dob,religion_id,community_id,mother_tongue_id,country_id,mobile,email,password,pass_value,status)
   VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,'Pending')`,
   [str(d.profile_created_by),n(d.gender),first,last,d.dob||'2000-01-01',
    n(d.religion_id)||null,n(d.community_id)||null,n(d.mother_tongue_id)||null,n(d.country_id)||null,mobile,email,hash,null]);
  const profileId='MP'+String(r.insertId).padStart(6,'0');
  await conn.execute('UPDATE tbl_register SET profile_id=? WHERE id=?',[profileId,r.insertId]);
  await conn.commit();
  ok(res,{id:r.insertId,user_id:r.insertId,profile_id:profileId,status:'Pending'},'Registration submitted successfully');
 } catch(e){await conn.rollback();throw e;} finally{conn.release();}
}));
router.post('/member-login',asyncHandler(async(req,res)=>{
 const username=str(req.body.username||req.body.email),password=String(req.body.password||'');
 if(!username||!password) return fail(res,400,'Username and password are required');
 const rows=await query('SELECT id,profile_id,first_name,last_name,email,mobile,password,status FROM tbl_register WHERE email=? OR mobile=? LIMIT 1',[username,username]);
 if(!rows.length) return fail(res,401,'Account not found');
 const u=rows[0];
 if(u.status!=='Completed') return fail(res,403,'Account is pending approval');
 let valid=false; try{valid=await bcrypt.compare(password,u.password)}catch{}
 if(!valid) return fail(res,401,'Invalid password');
 await query('UPDATE tbl_register SET last_login=NOW() WHERE id=?',[u.id]);
 const token=jwt.sign({id:u.id,role:'member',profile_id:u.profile_id},process.env.JWT_SECRET,{expiresIn:'7d'});
 ok(res,{token,user_id:u.id,user:{id:u.id,user_id:u.id,profile_id:u.profile_id,first_name:u.first_name,last_name:u.last_name,email:u.email,mobile:u.mobile}});
}));

// Homepage, search and profile details
router.get('/profiles/featured',asyncHandler(async(req,res)=>profilesList(req,res,' AND p.featured=1')));
router.get('/profiles/latest',asyncHandler(async(req,res)=>profilesList(req,res,'')));
router.get('/profiles/search',asyncHandler(async(req,res)=>{
 const parts=[],args=[];
 const map={gender:'gender',religion:'religion',marital:'marital_status',education:'highest_education',occupation:'occupation',country:'country_living_in',state:'state_living_in'};
 for(const [key,col] of Object.entries(map)){
  const value=str(req.query[key]);
  if(value && value!=='All' && value!=='0'){parts.push(` AND p.${col}=?`);args.push(n(value,value));}
 }
 const city=str(req.query.city); if(city){parts.push(' AND (p.city_living_in=? OR ct.name LIKE ?)');args.push(city,`%${city}%`);}
 const min=n(req.query.age_from),max=n(req.query.age_to);
 if(min){parts.push(` AND ${ageExpr}>=?`);args.push(min);}
 if(max){parts.push(` AND ${ageExpr}<=?`);args.push(max);}
 const {page,limit,offset}=pageArgs(req), where=parts.join('');
 const count=await query(`SELECT COUNT(*) AS total FROM tbl_member p LEFT JOIN tbl_city ct ON ct.id=CAST(p.city_living_in AS UNSIGNED) WHERE p.del=0 AND p.status='Active' ${where}`,args);
 const total=Number(count[0]?.total||0);
 const rows=await query(`${profileSelect} ${where} ORDER BY p.featured DESC,p.created_at DESC LIMIT ? OFFSET ?`,[...args,limit,offset]);
 const pages=Math.max(1,Math.ceil(total/limit));
 res.json({status:true,profiles:rows.map(profileCard),pagination:{current_page:page,total_pages:pages,total_records:total,per_page:limit},last_page:pages});
}));
router.get('/profiles/detail',asyncHandler(async(req,res)=>{
 const id=n(req.query.id); if(!id) return fail(res,400,'Profile id is required');
 const rows=await query(`${profileSelect} AND p.id=? LIMIT 1`,[id]);
 if(!rows.length) return fail(res,404,'Profile not found');
 const p=rows[0];
 const [family,partner]=await Promise.all([
  query('SELECT father_name,mother_name,fathers_occupation AS father_occupation,mothers_occupation AS mother_occupation,no_of_brothers,no_of_married_brothers,no_of_sisters,no_of_married_sisters,family_status FROM tbl_member WHERE id=? LIMIT 1',[id]),
  query('SELECT * FROM tbl_partner_preference WHERE member_id=? ORDER BY id DESC LIMIT 1',[id])
 ]);
 const pref=partner[0]||{};
 const detail={
  profile:{...profileCard(p),dob:p.date_of_birth,about:p.about_profile,education:p.education_name,
   location:[p.city,p.state,p.country].filter(Boolean).join(', '),father_name:p.father_name,mother_name:p.mother_name,
   height:label(p.height,await tagRows(214))||p.height},
  family_details:family[0]||{},
  partner_preferences:{...pref,age_range:pref.age_from&&pref.age_to?`${pref.age_from}-${pref.age_to}`:'',country:pref.country_living_in_p},
  verified:false,premium:false
 };
 if(p.photo_privacy==='public') {
  const images=await galleryList(id);
  detail.profile.gallery_photos=images.map(image=>image.image_path);
 }
 res.json(detail);
}));

// Member profile data. The old PHP form is backed by tbl_register; extended fields live in tbl_member.
router.get('/members/profile',asyncHandler(async(req,res)=>{
 const id=n(req.query.id); if(!id) return fail(res,400,'Member id is required');
 const rows=await query(`SELECT r.id,r.profile_created_by,r.gender,r.first_name,r.last_name,r.dob,r.religion_id,
 r.community_id,r.mother_tongue_id,r.country_id,r.mobile,r.email,r.profile_id,r.status,
 c.phonecode AS country_code FROM tbl_register r LEFT JOIN tbl_country c ON c.id=r.country_id WHERE r.id=? LIMIT 1`,[id]);
 if(!rows.length) return fail(res,404,'Member not found');
 const photos=await query("SELECT id,profile_photo FROM tbl_member WHERE id_user=? AND del=0 AND status='Active' AND photo_privacy='public' ORDER BY id DESC LIMIT 1",[id]);
 if(photos.length) rows[0].profile_photo=photos[0].profile_photo;
 ok(res,rows[0]);
}));
router.post('/members/profile',asyncHandler(async(req,res)=>{
 const id=n(req.query.id||req.body.id); if(!id) return fail(res,400,'Member id is required');
 const d=req.body||{};
 const fields={profile_created_by:'profile_created_by',gender:'gender',first_name:'first_name',last_name:'last_name',dob:'dob',
  religion_id:'religion_id',community_id:'community_id',mother_tongue_id:'mother_tongue_id',country_id:'country_id',mobile:'mobile',email:'email'};
 const sets=[],args=[];
 for(const [input,col] of Object.entries(fields)) if(d[input]!==undefined){sets.push(`${col}=?`);args.push(d[input]=== ''?null:d[input]);}
 if(!sets.length) return fail(res,400,'No supported profile fields supplied');
 args.push(id);
 const result=await query(`UPDATE tbl_register SET ${sets.join(',')},updated_at=NOW() WHERE id=?`,args);
 if(!result.affectedRows) return fail(res,404,'Member not found');
 ok(res,{id},'Profile updated successfully');
}));

// Content APIs
router.post('/contact',asyncHandler(async(req,res)=>{
 const d=req.body||{};
 if(!str(d.full_name)||!str(d.email)||!str(d.message)) return fail(res,400,'Name, email and message are required');
 await query('INSERT INTO tbl_contact (full_name,email,phone,subject,message) VALUES (?,?,?,?,?)',
  [str(d.full_name),str(d.email),str(d.phone),str(d.subject),str(d.message)]);
 res.json({status:'success',message:'Your message has been submitted successfully'});
}));
router.get('/pages',asyncHandler(async(req,res)=>{
 const slug=str(req.query.page_slug||req.query.slug); if(!slug) return fail(res,400,'Page slug is required');
 const rows=await query('SELECT * FROM tbl_pages WHERE page_slug=? AND status=1 LIMIT 1',[slug]);
 if(!rows.length) return fail(res,404,'Page not found');
 res.json({status:true,page:rows[0]});
}));
router.get('/testimonials',asyncHandler(async(req,res)=>{
 const {page,limit,offset}=pageArgs(req);
 const rows=await query('SELECT id,title,location,rating,year,message,featured_image,created_at FROM tbl_testimonials ORDER BY created_at DESC LIMIT ? OFFSET ?',[limit,offset]);
 res.json({status:true,data:rows});
}));
router.get('/memberships',asyncHandler(async(req,res)=>{
 const name=str(req.query.plan_type_name);
 let rows;
 if(name) rows=await query('SELECT * FROM tbl_membership WHERE del=0 AND plan_type=? ORDER BY id DESC',[name]);
 else rows=await query('SELECT * FROM tbl_membership WHERE del=0 ORDER BY id',[ ]);
 // The source dump may instead have approved rows in tbl_plan.
 if(!rows.length && !name) rows=await query("SELECT plan_id AS id,plan_name AS plan_type,plan_type AS plan_category,plan_amount AS registration_fee,plan_amount_type AS registration_currency,plan_duration,plan_contacts,profile,plan_msg,plan_sms,video,chat,plan_offers AS features FROM tbl_plan WHERE status='APPROVED' ORDER BY plan_id");
 res.json({status:true,plans:rows});
}));

export default router;
