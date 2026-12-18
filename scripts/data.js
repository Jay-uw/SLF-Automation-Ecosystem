const systems = [
    {
        id:'deadlines', name:'Legal Deadlines', icon:'hourglass', badge:'LEGAL',
        listLink:'https://slfo365.sharepoint.com/sites/SLF/Lists/Legal%20Deadlines%20Tracker/AllItems.aspx?env=WebViewList',
        formLink:'https://slfo365.sharepoint.com/:l:/s/SLF/JACrH0PBPgRkQ7D5Lcem-QulAd1GxEMrqbu-gcfbhiXckt0?nav=NTBjNzE3NjktYzkxYi00OGM4LTk4NTYtMGI2NGViNGE1NTE3',
        summary:'Tracks critical legal notices and statutory deadlines with an expanded USCIS/EOIR notice type library. Captures Form Numbers, Date Received, and Due Dates to ensure zero missed deadlines.',
        details:{
            input:'Form Submissions &middot; Teams Channel: DEADLINES',
            logic:'Attachment Sync, Expanded USCIS/EOIR Notice Types, Form # Capture',
            reporting:'Daily &amp; Weekly automated reports',
            sla:'60 min acknowledge / 24 hr closure',
            vizType:'chart_bar', vizTitle:'Deadline Status Distribution',
            vizDesc:'Expanded notice type list covering USCIS and EOIR notices. Auto-tags sent on every new ticket.'
        }
    },
    {
        id:'filings', name:'Legal Filings', icon:'file-pencil', badge:'ADMIN',
        listLink:'https://slfo365.sharepoint.com/sites/SLF/Lists/Legal%20Filings%20Tracker/AllItems.aspx?env=WebViewList',
        formLink:'https://slfo365.sharepoint.com/:l:/s/SLF/JAD9dyd7SX0URqiji6tv6CYBASo0g5zRVn7ggkcvFbWGtOM?nav=MWUyN2JmMzYtZDc3My00ZmRhLTljYWItZTY0OWJhODM5Yzky',
        summary:'Centralizes proof of filing (receipts and labels) ensuring full documentation integrity. Tracks Production Credit Amounts alongside Client, Attorney, and Paralegal assignments.',
        details:{
            input:'Form Submissions &middot; Teams Channel: FILINGS',
            logic:'Auto Attachment Mirroring &middot; Production Credit $ Extraction',
            reporting:'Daily automated reports',
            sla:'24 hr completion',
            vizType:'flow_filings', vizTitle:'Attachment Mirroring Workflow',
            vizDesc:'Staff posts a receipt or label image in Teams. The system auto-creates a ticket and mirrors the attachment, including parsing the Production Credit Amount, with zero manual uploads.'
        }
    },
    {
        id:'scheduling', name:'Legal Scheduling', icon:'calendar-event', badge:'ADMIN',
        listLink:'https://slfo365.sharepoint.com/sites/SLF/Lists/Legal%20Scheduling%20Tracker/AllItems.aspx?env=WebViewList',
        formLink:'https://slfo365.sharepoint.com/:l:/s/SLF/JAAYqfXDzJzER6lvAqNZGyh2AcRAIKX-ax7qsphPyXgOJyg?nav=ODJmZWVkMzctNjZhYS00YTExLTg2N2MtZDE1NmJmNDJlMzg4',
        summary:'Manages court dates and client meetings with a time-block calendar view. Features robust Form-to-Teams synchronization and anti-loop CreatedVia validation.',
        details:{
            input:'Form Submissions &middot; Teams Channel: Legal Scheduling',
            logic:'Time-Block Calendar View, Form-to-Teams Sync, Anti-Loop Validation',
            reporting:'Daily &amp; Weekly automated reports',
            sla:'15 min acknowledge / 24 hr completion',
            vizType:'custom_schedule', vizTitle:'Time Block Calendar Logic',
            vizDesc:'Visualizes exact start/end times to prevent scheduling conflicts. Form-to-Teams sync auto-posts a summary with anti-loop logic to block duplicate tickets.'
        }
    },
    {
        id:'complaints', name:'Client Complaints', icon:'alert-triangle', badge:'LEGAL',
        listLink:'https://slfo365.sharepoint.com/sites/SLF/Lists/Client%20Complaints%20Tracker/AllItems.aspx?env=WebViewList',
        formLink:'https://slfo365.sharepoint.com/:l:/s/SLF/JAAwOl1F7Q0cQaN9Fjt_sW3IAYclHae6GGxsKvnCJZil4PE?nav=ODY1ZmNlYTAtMTc2Ny00YTIwLTgzYzEtNzZjODk2Nzc5MmNm',
        summary:'Tracks, categorizes, and drives resolution of client dissatisfaction issues. Complaint type dropdowns enable systemic trend analysis by leadership over time.',
        details:{
            input:'Form Submissions &middot; Teams Channel: Client Complaints',
            logic:'Priority Segmentation &middot; Complaint Type Categorization',
            reporting:'Daily &amp; Weekly automated reports',
            sla:'60 min acknowledge / 24 hr closure',
            vizType:'chart_doughnut', vizTitle:'Complaint Category Breakdown',
            vizDesc:'Categorized complaint types allow leadership to track systemic trends and root causes. Priority segmentation ensures critical complaints surface immediately.'
        }
    },
    {
        id:'refunds', name:'Refunds', icon:'receipt-refund', badge:'LEGAL',
        listLink:'https://slfo365.sharepoint.com/sites/SLF/Lists/Refunds%20Ticket%20System/AllItems.aspx?env=WebViewList',
        formLink:'https://slfo365.sharepoint.com/:l:/s/SLF/JADDAHJjpfTpSodrVSi-B5O7ARg8l9mz-TTJuSO5Hdoz_DM?nav=MGIyMDM5YWEtYTdmNy00MTQwLTg0NTctZDhlZWEyZDUwMzBl',
        summary:'High-priority financial tracking for refund approvals and processing. Computes a sum-total per agent to provide real-time accountability and billing oversight.',
        details:{
            input:'Form Submissions &middot; Teams Channel: Refunds',
            logic:'Financial Sum Total $ per Agent Aggregation &middot; Dual-Shield Anti-Loop',
            reporting:'Daily &amp; Weekly automated reports',
            sla:'60 min acknowledge / 48 hr closure',
            vizType:'chart_financial', vizTitle:'Weekly Refunds by Agent',
            vizDesc:'The "Sum Total per Agent" equation aggregates all refund amounts per agent, giving billing leadership instant financial accountability per team member.'
        }
    },
    {
        id:'itissues', name:'IT Issues', icon:'device-laptop', badge:'IT',
        listLink:'https://slfo365.sharepoint.com/sites/SLF/Lists/HubSpot%20Issues%20Tracker/AllItems.aspx?env=WebViewList',
        formLink:'https://slfo365.sharepoint.com/:l:/s/SLF/JADhZuGi6nWMS4Kz2PNZwVOtAWEaqYTfZxC7OyH5gjSHE6Q?nav=MmU3MDIxM2YtYTAwYS00MzE3LWI2MjQtOTk1MGQ0ZTM1MDIx',
        summary:'Captures, tracks, and routes general IT issues, network problems, and software bugs firm-wide. Smart text parsing extracts issue type, urgency, and details from unstructured Teams posts.',
        details:{
            input:'Form Submissions &middot; Teams Channel: Operations Issues',
            logic:'Smart Text Parsing, Fault-Tolerant Extraction, Real-time Deep Links',
            reporting:'Real-time dashboard with back-to-Teams deep links',
            sla:'Real-time routing',
            vizType:'flow_it', vizTitle:'Smart Parsing & IT Routing',
            vizDesc:'Unstructured Teams posts are parsed to extract Issue Category, Urgency, and Details. Each ticket carries a deep link back to the original Teams thread for fast resolution.'
        }
    },
    {
        id:'inquiries', name:'Client Inquiries', icon:'messages', badge:'LEGAL',
        listLink:'https://slfo365.sharepoint.com/sites/SLF/Lists/Client%20Inquiries%20Tracker/AllItems.aspx?env=WebViewList',
        formLink:'https://slfo365.sharepoint.com/:l:/s/SLF/JAAZM-Y9cBz1RqThTPHbzFaOAXoB7f9-OwxLYcIu1ZtB0gQ?nav=NGIwYWQzNTAtYWI3Zi00OGIyLWJmMTQtNDNmZjViMjA1NTc5',
        summary:'This permanent inquiry management system was built from scratch to replace the temporary pilot. Routes by Inquiry Type and Urgency, with full SLA tracking.',
        details:{
            input:'Form Submissions &middot; Teams Channel: Client Inquiries',
            logic:'Inquiry Type &amp; Urgency Routing &middot; Dual-Shield Anti-Loop',
            reporting:'Daily automated reports',
            sla:'60 min acknowledge / 24 hr closure',
            vizType:'flow_inquiries', vizTitle:'Inquiry Triage & Routing Flow',
            vizDesc:'Each inquiry is categorized by Type and flagged by Urgency. The system auto-routes and notifies the assigned attorney/paralegal, with a Teams sync post for full channel visibility.'
        }
    },
    {
        id:'reimbursements', name:'Reimbursements', icon:'cash', badge:'HR',
        hasTeamsChannel: false,
        listLink:null,
        formLink:'https://slfo365.sharepoint.com/:l:/s/SLF/JAASxeRThmcYSKn91JOJ-BboAY7fpZYJyyyU8jBBfyRCgtE?nav=ZmEyMTVkNDktOTFlOC00NjdkLWEwYjAtM2Q1NjNiOTZhMzgy',
        summary:'We encourage all employees to fill out this form whenever they incur expenses related to company-sponsored events and activities. Submitting a reimbursement request ensures your expenses are reviewed and processed through the proper approval pipeline.',
        details:{
            input:'Employee Form Submission',
            logic:'Finance approves or rejects pending requests. Only approved requests proceed to payment.',
            reporting:'Status-based views per workflow stage',
            sla:'Approval-based pipeline',
            vizType:'flow_reimbursements', vizTitle:'Reimbursement Approval Pipeline',
            vizDesc:'Employees submit requests with event details, amount, currency, and receipt. The four possible statuses are Pending, Approved, Rejected and Paid.'
        }
    },
    {
        id:'billing', name:'Billing', icon:'file-dollar', badge:'ADMIN',
        listLink:'https://slfo365.sharepoint.com/sites/SLF/Lists/Billing%20Ticket%20System/AllItems.aspx?env=WebViewList',
        formLink:'https://slfo365.sharepoint.com/:l:/s/SLF/JAAZ_6kfzv3CRYri5Xdhm9SOAaNzkuTIhnGTD6Y4oiwt5Q4?nav=NjJkYTAwY2ItMmY2NC00ZWM5LTk0ZmItZWVjYWY3NWM5Mzlj',
        summary:'A revamped ticket system for the Billing department. Requests route through Teams with an automatic summary sync back to the channel, anti-loop validation, and a fast acknowledgment window.',
        details:{
            input:'Form Submissions &middot; Teams Channel: Billing',
            logic:'Automated Teams Summary Sync &middot; CreatedVia Anti-Loop Validation',
            reporting:'Daily automated reports',
            sla:'15 min acknowledge / 24 hr completion',
            vizType:'flow_billing', vizTitle:'Billing Request Flow',
            vizDesc:'A billing request submitted via form or Teams triggers an automatic summary post back to the channel, with a deep link connecting the ticket to its originating thread.'
        }
    },
    {
        id:'forms_request', name:'Forms Request', icon:'file-check', badge:'LEGAL',
        listLink:'https://slfo365.sharepoint.com/sites/SLF/Lists/Forms%20Request%20Tracker/AllItems.aspx?env=WebViewList',
        formLink:'https://slfo365.sharepoint.com/:l:/s/SLF/JAAReJE1ofsES6rbobVRizHqAerEVBf3V9s9QjbMcFwF7BY?nav=MDdhNDU3MzQtZmRjNC00M2IyLWIwOTYtNTQzOTk2NGZmZjU5',
        summary:'Tracks requests for specific case forms, supporting multiple Form Numbers per request alongside Case Type and Due Date so nothing slips past its deadline.',
        details:{
            input:'Form Submissions &middot; Teams Channel: Forms Request',
            logic:'Multi-Select Form Number Tagging &middot; Dual-Shield Anti-Loop',
            reporting:'Daily automated reports',
            sla:'60 min acknowledge / 1 week closure',
            vizType:'chart_bar', vizTitle:'Forms Request Status Distribution',
            vizData:{ labels:['Pending Review','In Progress','Completed'], data:[9,4,21], colors:['#f59e0b','#3b82f6','#22c55e'], label:'Requests' },
            vizDesc:'Each request can tag multiple form numbers at once and carries its own Due Date, giving a clear view of what still needs attorney or paralegal action.'
        }
    },
    {
        id:'translations', name:'Translations', icon:'language', badge:'ADMIN',
        listLink:'https://slfo365.sharepoint.com/sites/SLF/Lists/Translations%20Tracker/AllItems.aspx?env=WebViewList',
        formLink:'https://slfo365.sharepoint.com/:l:/s/SLF/JACAp2aBkWa8SbGvrc6_BmZ9AYCfZ4l5ffAlZvydwY5Iaic?nav=Njk5MmY5YWMtNzNmMy00YTFmLTkzNjUtMGM1MDFkYTNiNGNi',
        summary:'Replicates the same automated ticket model for the translations team, routing document translation requests with full Teams sync and anti-loop protection.',
        details:{
            input:'Form Submissions &middot; Teams Channel: Translations',
            logic:'Automated Teams Sync &middot; Dual-Shield Anti-Loop',
            reporting:'Daily automated reports',
            sla:'24 hr completion',
            vizType:'flow_translations', vizTitle:'Translation Request Flow',
            vizDesc:'A translation request submitted via form or Teams is tagged and synced automatically, then routed for completion within the 24-hour window.'
        }
    },
    {
        id:'attorney_review', name:'Filings for Attorney Review', icon:'briefcase', badge:'LEGAL',
        listLink:'https://slfo365.sharepoint.com/sites/SLF/Lists/Filings%20For%20Attorney%20Review%20Ticket%20System/AllItems.aspx?env=WebViewList&npsAction=createList',
        formLink:'https://slfo365.sharepoint.com/:l:/s/SLF/JAB8GkVgX6fOQLkwuGAVMFGaAUrS7EyQlXvbjZGI1JXIYPg?nav=MDRhNGYzOTAtYzQwMy00M2U0LWE5MGMtYTY3YjNlYzlhYjNm',
        summary:'A dedicated ticket system that routes filings requiring attorney review before submission, using the same Teams-to-SharePoint automation pattern used across the other trackers.',
        details:{
            input:'Form Submissions &middot; Teams Channel: Filings For Attorney Review',
            logic:'Flow Routing Logic &middot; Dual-Shield Anti-Loop Validation',
            reporting:'Daily automated reports',
            sla:'60 min acknowledge / 48 hr completion',
            vizType:'flow_attorney_review', vizTitle:'Attorney Review Routing Flow',
            vizDesc:'A filing submitted for review is routed automatically based on flow logic, then assigned to the correct attorney with a deep link back to its originating Teams thread.'
        }
    }
];

const matrixData = [
    {feature:'Teams \u2192 SharePoint Sync',   cat:'sync',        d:1,f:1,s:1,c:1,r:1,h:1,i:1,rb:0, bl:1,fr:1,tr:1,ar:1},
    {feature:'Auto-Attachments',               cat:'attachments', d:1,f:1,s:0,c:1,r:1,h:0,i:1,rb:0, bl:1,fr:1,tr:1,ar:1},
    {feature:'"Back to Teams" Deep Link',      cat:'sync',        d:1,f:1,s:1,c:1,r:1,h:1,i:1,rb:0, bl:1,fr:1,tr:1,ar:1},
    {feature:'Calendar View',                  cat:'calendar',    d:1,f:1,s:1,c:0,r:0,h:0,i:0,rb:0, bl:0,fr:0,tr:0,ar:0},
    {feature:'Financial Sum Logic ($)',        cat:'financial',   d:0,f:0,s:0,c:0,r:1,h:0,i:0,rb:0, bl:0,fr:0,tr:0,ar:0},
    {feature:'Production Credit Tracking',    cat:'financial',   d:0,f:1,s:0,c:0,r:0,h:0,i:0,rb:0, bl:0,fr:0,tr:0,ar:0},
    {feature:'Priority Segmentation',         cat:'priority',    d:1,f:1,s:0,c:1,r:0,h:1,i:1,rb:0, bl:0,fr:0,tr:0,ar:1},
    {feature:'Smart Text Parsing',            cat:'parsing',     d:0,f:0,s:0,c:0,r:0,h:1,i:0,rb:0, bl:0,fr:0,tr:0,ar:0},
    {feature:'Anti-Loop Validation',          cat:'antiloop',    d:1,f:1,s:1,c:1,r:1,h:1,i:1,rb:0, bl:1,fr:1,tr:1,ar:1},
    {feature:'SLA Metrics (Ack + Close)',     cat:'sla',         d:1,f:1,s:1,c:1,r:1,h:0,i:1,rb:0, bl:1,fr:1,tr:1,ar:1},
    {feature:'Daily Automated Reports',       cat:'reports',     d:1,f:1,s:1,c:1,r:1,h:0,i:1,rb:0, bl:1,fr:1,tr:1,ar:1},
    {feature:'Weekly Automated Reports',      cat:'reports',     d:1,f:1,s:1,c:1,r:1,h:0,i:0,rb:0, bl:0,fr:0,tr:0,ar:0},
    {feature:'Approval Workflow Pipeline',    cat:'sla',         d:0,f:0,s:0,c:0,r:0,h:0,i:0,rb:1, bl:0,fr:0,tr:0,ar:0}
];

// Each step contains a Tabler icon name, a label and a description.
const workflowSteps = {
    filings: [
        ['messages', 'Teams Post', 'Staff uploads receipt / label image'],
        ['bolt', 'Power Automate', 'Extracts file + Production Credit $'],
        ['file-dollar', 'SharePoint Ticket', 'Created with attachment + credit amount']
    ],
    itissues: [
        ['messages', 'Teams Post', '"Issue: Printer offline, 2nd floor"'],
        ['search', 'Smart Text Parsing', 'Extracts: Category, Urgency, Details'],
        ['ticket', 'IT Ticket Created & Routed', 'Deep link back to Teams thread included']
    ],
    inquiries: [
        ['messages', 'Inquiry Received', 'Via Teams channel or form submission'],
        ['bolt', 'Urgency & Type Routing', 'Auto-assigns Attorney + Paralegal'],
        ['user-check', 'Ticket Assigned + Notified', 'Teams sync post &middot; SLA timer starts']
    ],
    reimbursements: [
        ['hourglass', 'Pending', 'Employee submits request with event, amount & receipt'],
        ['circle-check', 'Approved', 'Finance reviews and approves the reimbursement'],
        ['circle-x', 'Rejected', 'Request rejected with reason noted'],
        ['cash', 'Paid', 'Reimbursement confirmed and payment processed']
    ],
    billing: [
        ['messages', 'Billing Request Submitted', 'Via form or Teams channel post'],
        ['bolt', 'Power Automate Sync', 'Posts summary back to Teams + anti-loop check'],
        ['file-dollar', 'Ticket Tracked', '15 min acknowledgment timer starts']
    ],
    translations: [
        ['messages', 'Translation Request Submitted', 'Via form or Teams channel post'],
        ['bolt', 'Power Automate Sync', 'Automated tag + attachment upload to bot post'],
        ['language', 'Ticket Routed', 'Assigned for completion within 24 hours']
    ],
    attorney_review: [
        ['file-pencil', 'Filing Submitted for Review', 'Via form or Teams channel post'],
        ['route', 'Power Automate Routing', 'Flow logic routes by case + anti-loop check'],
        ['briefcase', 'Routed to Attorney', 'Ticket tracked with 48 hr completion window']
    ],
};
