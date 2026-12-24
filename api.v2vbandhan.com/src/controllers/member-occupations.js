import * as model from '../models/member-occupations.js';
import { getById } from '../models/members.js';
import { fail,ok } from '../utils/http.js';
export async function list(req,res) {if(!await getById(req.params.profileId,'members',req.user.id)) return fail(res,404,'Member not found');ok(res,await model.list(req.params.profileId),'Member occupations loaded');}
