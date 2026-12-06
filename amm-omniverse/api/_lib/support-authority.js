export function hasSupportAuthority(user,configuredIds=process.env.TRYAMM_SUPPORT_OPERATOR_USER_IDS||''){
 const ids=String(configuredIds).split(',').map(x=>x.trim()).filter(Boolean)
 if(user?.id&&ids.includes(user.id))return true
 const roles=[user?.app_metadata?.role,...(Array.isArray(user?.app_metadata?.roles)?user.app_metadata.roles:[])]
 return roles.some(role=>['support','support-admin','admin','founder','superadmin','platform-admin'].includes(String(role||'').toLowerCase()))
}


 // Delegated staff receive only explicitly assigned, human-reviewed routine tickets.
 // Assignment IDs must come from server-managed app_metadata, never user_metadata.
 // Existing authorized operators are unchanged.
export function delegatedSupportScope(user){
 if(!user?.id||user?.__security?.aal!=='aal2')return null
 const roles=[user.app_metadata?.role,...(Array.isArray(user.app_metadata?.roles)?user.app_metadata.roles:[])].map(r=>String(r||'').toLowerCase())
 const senior=roles.some(r=>['senior-ticket-agent','ticket-supervisor','trust-safety-admin'].includes(r))
 if(!senior&&!roles.includes('ticket-agent'))return null
 const assigned=user.app_metadata?.routine_support_ticket_ids
 const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
 if(!Array.isArray(assigned)||assigned.length>100)return null
 const ticketIds=[...new Set(assigned.filter(id=>typeof id==='string'&&uuid.test(id)).map(id=>id.toLowerCase()))]
 if(!ticketIds.length)return null
 return {ticketIds,category:'in.(website-setup,technical,accessibility)',statuses:senior?['open','in_review','waiting_customer','resolved']:['waiting_customer']}
}
