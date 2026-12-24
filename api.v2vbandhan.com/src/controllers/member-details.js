import {list as get} from '../models/member-details.js';
import {getById} from '../models/members.js';
import {ok,fail} from '../utils/http.js';
export async function list(req,res) {if(!await getById(req.params.profileId,'members',req.user.id))return fail(res,404,'Member not found');ok(res,await get(req.params.profileId),'Member details loaded');}
