export function hasSupportAuthority(user,configuredIds=process.env.TRYAMM_SUPPORT_OPERATOR_USER_IDS||''){
 const ids=String(configuredIds).split(',').map(x=>x.trim()).filter(Boolean)
 if(user?.id&&ids.includes(user.id))return true
 const roles=[user?.app_metadata?.role,...(Array.isArray(user?.app_metadata?.roles)?user.app_metadata.roles:[])]
 return roles.some(role=>['support','support-admin','admin','founder','superadmin','platform-admin'].includes(String(role||'').toLowerCase()))
}


 // Delegated staff receive only routine categories until assignment and risk
 // classification are persisted. Existing authorized operators are unchanged.
export function delegatedSupportScope(user){
 if(!user?.id||user?.__security?.aal!=='aal2')return null
 const roles=[user.app_metadata?.role,...(Array.isArray(user.app_metadata?.roles)?user.app_metadata.roles:[])].map(r=>String(r||'').toLowerCase())
 const senior=roles.some(r=>['senior-ticket-agent','ticket-supervisor','trust-safety-admin'].includes(r))
 if(!senior&&!roles.includes('ticket-agent'))return null
 return {category:'in.(website-setup,technical,accessibility)',statuses:senior?['open','in_review','waiting_customer','resolved']:['waiting_customer']}
}
