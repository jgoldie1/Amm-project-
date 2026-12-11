// Only a server-verified owner may prepare a share link to an explicitly public room.
export function publicLiveShare(room,userId){
 if(!room||!userId||room.host_user_id!==userId||room.status!=='open'||room.visibility!=='public')return null;
 if(typeof room.room_name!=='string'||!/^[a-z0-9][a-z0-9_-]{0,79}$/.test(room.room_name))return null;
 return {room:room.room_name,role:'viewer',path:'/live?watch='+encodeURIComponent(room.room_name),automaticPublishing:false};
}
