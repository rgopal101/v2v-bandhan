import * as model from '../models/india-pincodes.js';
import {fail,ok} from '../utils/http.js';
export async function search(req,res){
 const pin=String(req.query.pincode||'');if(!/^[1-9]\d{5}$/.test(pin))return fail(res,400,'Enter a valid six-digit Indian PIN code');
 try{ok(res,await model.search(pin,String(req.query.search||'').trim().slice(0,100)),'PIN locations loaded');}
 catch(e){if(e.code==='ER_NO_SUCH_TABLE')return fail(res,503,'PIN directory is not installed. Run setup:pincodes in Plesk.');throw e;}
}
export async function hierarchy(req,res){
 const pin=String(req.query.pincode||'');const parent=String(req.query.parent||'').trim();
 if(!/^[1-9]\d{5}$/.test(pin)||!parent)return fail(res,400,'A six-digit PIN and parent location are required');
 ok(res,await model.hierarchy(pin,req.params.level,parent),'Available location hierarchy loaded');
}
