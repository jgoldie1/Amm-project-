const domains=[
 ['close','Financial close and reconciliation','trial balance, general ledger, bank reconciliation and close checklist','unreconciled balances and unsupported adjustments'],
 ['inventory','Inventory and supply chain','stock movements, cycle counts, lead times and demand history','stockouts, excess inventory and quantity discrepancies'],
 ['procurement','Procurement and vendors','purchase orders, contracts, receipts and supplier performance','price deviations, missing approvals and late deliveries'],
 ['production','Production and operations','production orders, capacity schedules, downtime and quality records','capacity constraints, scrap and schedule variance'],
 ['data','ERP system and data management','data dictionary, master records, permissions and change logs','duplicates, missing fields and invalid access'],
 ['reporting','Reporting and executive decisions','approved KPI definitions, period results and targets','unexplained variances and inconsistent definitions'],
 ['payables','Accounts payable and cash management','invoice register, matched purchase orders, payment terms and cash ledger','duplicate invoices, unmatched receipts and overdue obligations'],
 ['receivables','Accounts receivable and collections','invoice aging, settlement records, credits and disputes','past-due balances and unsupported collection claims'],
 ['forecast','Budgeting and forecasting','approved budget, actuals, seasonality and assumptions','forecast error, unrealistic assumptions and funding gaps'],
 ['workforce','Workforce and project operations','approved staffing plans, timesheets, project budgets and delivery records','capacity gaps, unapproved changes and allocation errors']
] as const
const reviews=[
 ['reconcile','Reconcile records','Compare totals and record keys across supplied sources. List unresolved differences without posting adjustments.'],
 ['variance','Explain variances','Calculate absolute and percentage differences against the supplied baseline; explain only evidenced drivers.'],
 ['quality','Check data quality','Identify missing fields, duplicates, inconsistent periods and units. State coverage limitations.'],
 ['exceptions','Prioritize exceptions','Rank observed exceptions by documented impact and urgency. Separate confirmed issues from suspected ones.'],
 ['trend','Review trends','Compare consistent periods and explain seasonality or changes only where supported.'],
 ['scenario','Model scenarios','Create conservative, base and optimistic scenarios with explicit assumptions and sensitivity. Do not label scenarios forecasts of certainty.'],
 ['controls','Review control gaps','Map supplied approvals, permissions and audit evidence to the process; flag missing controls for human review.'],
 ['bottleneck','Identify bottlenecks','Use supplied timestamps and volumes to locate delays and quantify measurable impact.'],
 ['actions','Draft remediation','Propose reversible corrective steps, owners and acceptance checks. No actions are executed.'],
 ['brief','Prepare executive brief','Summarize verified facts, open questions, limitations and next review decisions with source references.']
] as const
export function listQuantumERPTasks(){
 return domains.flatMap(([domain,title,records,risk])=>reviews.map(([kind,action,instruction])=>({
  id:domain+'-'+kind,domain,domainTitle:title,title:action,
  prompt:'Review '+title.toLowerCase()+'. Use only authorized, supplied records: '+records+'. Focus on '+risk+'. '+instruction+' Cite record identifiers and reporting dates; mark missing inputs, avoid inventing data and distinguish estimates. Return a findings table, evidence references, unresolved risks and human approval requirements.',
  requiredRecords:records,executionAuthorized:false,financialPostingAuthorized:false,externalCommunicationAuthorized:false
 })))
}
export function getQuantumERPTask(id:string){
 const task=listQuantumERPTasks().find(t=>t.id===id)
 if(!task)throw Error('Unknown ERP review task')
 return task
}
