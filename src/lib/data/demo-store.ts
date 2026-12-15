import type {
  ActionPlanLinkage,
  AuditLog,
  Contribution,
  DistrictImihigo,
  Member,
  Partner,
  PartnerActionPlan,
  RolePermissions,
  Sector,
  UserProfile,
} from "../types";

export interface DemoDatabase {
  role_permissions: RolePermissions[];
  user_profiles: UserProfile[];
  sectors: Sector[];
  partners: Partner[];
  district_imihigo: DistrictImihigo[];
  partner_action_plans: PartnerActionPlan[];
  action_plan_linkages: ActionPlanLinkage[];
  members: Member[];
  contributions: Contribution[];
  audit_logs: AuditLog[];
}

function seedDemoDatabase(): DemoDatabase {
  return {
    role_permissions: [
      {
        role: "superadmin",
        description:
          "Full system administration including user roles, permissions matrix, and payment overrides.",
        can_manage_users: true,
        can_manage_partners: true,
        can_manage_action_plans: true,
        can_manage_imihigo: true,
        can_manage_linkages: true,
        can_register_members: true,
        can_view_members: true,
        can_record_contributions: true,
        can_verify_payments: true,
        can_export_reports: true,
      },
      {
        role: "admin",
        description:
          "District JADF / PSF coordinator managing partners, Imihigo, member profiles, contributions, and reports.",
        can_manage_users: false,
        can_manage_partners: true,
        can_manage_action_plans: true,
        can_manage_imihigo: true,
        can_manage_linkages: true,
        can_register_members: true,
        can_view_members: true,
        can_record_contributions: true,
        can_verify_payments: true,
        can_export_reports: true,
      },
      {
        role: "member",
        description:
          "Registered Rubavu-PSF private sector member able to view public JADF data, manage own profile, and make contributions.",
        can_manage_users: false,
        can_manage_partners: false,
        can_manage_action_plans: false,
        can_manage_imihigo: false,
        can_manage_linkages: false,
        can_register_members: false,
        can_view_members: false,
        can_record_contributions: false,
        can_verify_payments: false,
        can_export_reports: false,
      },
    ],
    user_profiles: [
      {
        id: "77777777-7777-4777-8777-000000000001",
        email: "superadmin@rubavu-demo.rw",
        full_name: "District System Superadmin",
        phone: "+250 788 000 001",
        role: "superadmin",
        department: "Rubavu District IT & Governance",
        is_active: true,
        created_at: "2026-07-01T08:00:00Z",
      },
      {
        id: "77777777-7777-4777-8777-000000000002",
        email: "admin@rubavu-demo.rw",
        full_name: "JADF & PSF Coordinator",
        phone: "+250 788 000 002",
        role: "admin",
        department: "JADF Coordination Office",
        is_active: true,
        created_at: "2026-07-02T09:00:00Z",
      },
      {
        id: "77777777-7777-4777-8777-000000000003",
        email: "member@rubavu-demo.rw",
        full_name: "Aline Mukamana",
        phone: "+250 788 000 201",
        role: "member",
        department: "Private Sector Member",
        is_active: true,
        created_at: "2026-07-05T10:00:00Z",
      },
    ],
    sectors: [
      { code: "BUG", name: "Bugeshi", urban_rural: "Rural", population_est: 36200 },
      { code: "BUS", name: "Busasamana", urban_rural: "Rural", population_est: 39400 },
      { code: "CYA", name: "Cyanzarwe", urban_rural: "Rural", population_est: 34800 },
      { code: "GIS", name: "Gisenyi", urban_rural: "Urban", population_est: 62500 },
      { code: "KAN", name: "Kanama", urban_rural: "Rural", population_est: 37100 },
      { code: "KNZ", name: "Kanzenze", urban_rural: "Rural", population_est: 29800 },
      { code: "MUD", name: "Mudende", urban_rural: "Rural", population_est: 32400 },
      { code: "NYK", name: "Nyakiriba", urban_rural: "Peri-Urban", population_est: 35600 },
      { code: "NYM", name: "Nyamyumba", urban_rural: "Peri-Urban", population_est: 44200 },
      { code: "NYU", name: "Nyundo", urban_rural: "Peri-Urban", population_est: 41500 },
      { code: "RUB", name: "Rubavu", urban_rural: "Urban", population_est: 58900 },
      { code: "RUG", name: "Rugerero", urban_rural: "Peri-Urban", population_est: 51300 },
    ],
    partners: [
      { id: "11111111-1111-4111-8111-000000000001", partner_name: "Kivu Agri-Export Cooperative", acronym: "KAEC", partner_type: "COOPERATIVE", legal_personality_status: "Verified", legal_personality_ref: "RCA/W/2024/0814", collaboration_letter_status: "Signed", collaboration_letter_ref: "RBV/COL/2025/012", cluster: "ECONOMIC", imirenge: ["Bugeshi", "Busasamana", "Mudende", "Cyanzarwe"], focal_person: "Jean Bosco Habimana", email: "focal@kivu-agri.example.rw", phone: "+250 788 000 101", annual_budget: 420000000, fiscal_year: "2026/2027", status: "Active", notes: "Irish potato, horticulture aggregation, and cross-border cold chain." },
      { id: "11111111-1111-4111-8111-000000000002", partner_name: "Rubavu Private Sector Federation Chapter", acronym: "PSF-RBV", partner_type: "PSF", legal_personality_status: "Verified", legal_personality_ref: "PSF/RBV/CH/001", collaboration_letter_status: "Signed", collaboration_letter_ref: "RBV/COL/2025/001", cluster: "ECONOMIC", imirenge: ["Gisenyi", "Rubavu", "Rugerero", "Nyamyumba"], focal_person: "Aline Mukamana", email: "chapter@rubavu-psf.example.rw", phone: "+250 788 000 102", annual_budget: 310000000, fiscal_year: "2026/2027", status: "Active", notes: "Coordinating cross-border traders, hospitality, SMEs, and member contributions." },
      { id: "11111111-1111-4111-8111-000000000003", partner_name: "Lake Kivu Hospitality Group Ltd", acronym: "LKHG", partner_type: "COMPANY", legal_personality_status: "Verified", legal_personality_ref: "RDB/108934221", collaboration_letter_status: "Signed", collaboration_letter_ref: "RBV/COL/2025/034", cluster: "ECONOMIC", imirenge: ["Gisenyi", "Nyamyumba", "Rubavu"], focal_person: "Patrick Nshimiyimana", email: "partnerships@lkhg.example.rw", phone: "+250 788 000 103", annual_budget: 680000000, fiscal_year: "2026/2027", status: "Active", notes: "Eco-tourism, lakeside resorts, vocational hospitality apprenticeships." },
      { id: "11111111-1111-4111-8111-000000000004", partner_name: "Imbuto & Youth Skills Rwanda", acronym: "IYSR", partner_type: "LNNGO", legal_personality_status: "Verified", legal_personality_ref: "RGB/NGO/2023/1492", collaboration_letter_status: "Signed", collaboration_letter_ref: "RBV/COL/2025/048", cluster: "SOCIAL", imirenge: ["Rugerero", "Nyundo", "Kanama", "Nyakiriba"], focal_person: "Claudine Uwimana", email: "rubavu@iysr.example.rw", phone: "+250 788 000 104", annual_budget: 245000000, fiscal_year: "2026/2027", status: "Active", notes: "TVET youth training, digital literacy, and school retention programs." },
      { id: "11111111-1111-4111-8111-000000000005", partner_name: "Water for Western Hills International", acronym: "WWHI", partner_type: "INGO", legal_personality_status: "Verified", legal_personality_ref: "RGB/INGO/2022/0419", collaboration_letter_status: "Signed", collaboration_letter_ref: "RBV/COL/2025/019", cluster: "SOCIAL", imirenge: ["Bugeshi", "Kanzenze", "Cyanzarwe", "Mudende"], focal_person: "Dr. Samuel Okafor", email: "rwanda@wwhi.example.org", phone: "+250 788 000 105", annual_budget: 1150000000, fiscal_year: "2026/2027", status: "Active", notes: "Clean water supply pipelines, school WASH facilities, hygiene campaigns." },
      { id: "11111111-1111-4111-8111-000000000006", partner_name: "Nyundo Interfaith Health Mission", acronym: "NIHM", partner_type: "FBO", legal_personality_status: "Verified", legal_personality_ref: "RGB/FBO/2021/0312", collaboration_letter_status: "Signed", collaboration_letter_ref: "RBV/COL/2025/027", cluster: "SOCIAL", imirenge: ["Nyundo", "Kanama", "Nyakiriba", "Rugerero"], focal_person: "Pastor Grace Ingabire", email: "office@nihm.example.rw", phone: "+250 788 000 106", annual_budget: 195000000, fiscal_year: "2026/2027", status: "Active", notes: "Community nutrition, maternal health outreach, and ECD centers." },
      { id: "11111111-1111-4111-8111-000000000007", partner_name: "Civic Voice Western Province", acronym: "CVWP", partner_type: "LNNGO", legal_personality_status: "Verified", legal_personality_ref: "RGB/NGO/2024/1781", collaboration_letter_status: "Signed", collaboration_letter_ref: "RBV/COL/2026/005", cluster: "GOVERNANCE", imirenge: ["Gisenyi", "Rubavu", "Kanama", "Kanzenze"], focal_person: "Eric Mugisha", email: "coord@cvwp.example.rw", phone: "+250 788 000 107", annual_budget: 165000000, fiscal_year: "2026/2027", status: "Active", notes: "Citizen participation forums, budget transparency, and legal aid clinics." },
      { id: "11111111-1111-4111-8111-000000000008", partner_name: "Cross-Border Trade Facilitation Forum", acronym: "CBTF", partner_type: "INGO", legal_personality_status: "Verified", legal_personality_ref: "RGB/INGO/2023/0602", collaboration_letter_status: "Signed", collaboration_letter_ref: "RBV/COL/2025/051", cluster: "GOVERNANCE", imirenge: ["Gisenyi", "Rubavu", "Busasamana"], focal_person: "Marie Claire Tuyishime", email: "rubavu@cbtf.example.org", phone: "+250 788 000 108", annual_budget: 540000000, fiscal_year: "2026/2027", status: "Active", notes: "Streamlined border procedures, women trader safety, customs awareness." },
      { id: "11111111-1111-4111-8111-000000000009", partner_name: "Virunga Coffee & Dairy Processors", acronym: "VCDP", partner_type: "COMPANY", legal_personality_status: "Verified", legal_personality_ref: "RDB/112045903", collaboration_letter_status: "Pending", collaboration_letter_ref: "RBV/COL/2026/PENDING-09", cluster: "ECONOMIC", imirenge: ["Mudende", "Kanama", "Kanzenze"], focal_person: "Emmanuel Hakizimana", email: "info@vcdp.example.rw", phone: "+250 788 000 109", annual_budget: 385000000, fiscal_year: "2026/2027", status: "Active", notes: "Specialty coffee washing stations and smallholder dairy collection centers." },
      { id: "11111111-1111-4111-8111-000000000010", partner_name: "Rubavu Digital Youth Network", acronym: "RDYN", partner_type: "OTHERS", legal_personality_status: "Pending", legal_personality_ref: "PENDING-2026", collaboration_letter_status: "Pending", collaboration_letter_ref: null, cluster: "GOVERNANCE", imirenge: ["Gisenyi", "Rugerero", "Nyundo"], focal_person: "Ange Umutoni", email: "hello@rdyn.example.rw", phone: "+250 788 000 110", annual_budget: 88000000, fiscal_year: "2026/2027", status: "Pending Review", notes: "Open data literacy, youth civic tech labs, and e-government onboarding." },
      { id: "11111111-1111-4111-8111-000000000011", partner_name: "Karongi-Rubavu Women Artisans Union", acronym: "KRWAU", partner_type: "COOPERATIVE", legal_personality_status: "Verified", legal_personality_ref: "RCA/W/2023/0458", collaboration_letter_status: "Signed", collaboration_letter_ref: "RBV/COL/2025/063", cluster: "SOCIAL", imirenge: ["Nyamyumba", "Rubavu", "Nyakiriba"], focal_person: "Beatrice Nyirahabimana", email: "union@krwau.example.rw", phone: "+250 788 000 111", annual_budget: 124000000, fiscal_year: "2026/2027", status: "Active", notes: "Women-led cooperatives in basketry, tailoring, and eco-crafts." },
      { id: "11111111-1111-4111-8111-000000000012", partner_name: "St. Vincent Parish Social Outreach", acronym: "SVPSO", partner_type: "FBO", legal_personality_status: "Verified", legal_personality_ref: "RGB/FBO/2020/0188", collaboration_letter_status: "Expired", collaboration_letter_ref: "RBV/COL/2023/071", cluster: "GOVERNANCE", imirenge: ["Gisenyi", "Bugeshi", "Busasamana"], focal_person: "Deacon Francois Ndayisaba", email: "outreach@svpso.example.rw", phone: "+250 788 000 112", annual_budget: 112000000, fiscal_year: "2026/2027", status: "Active", notes: "Peacebuilding dialogues, family mediation, and vulnerability registry support." },
    ],
    district_imihigo: [
      { id: "22222222-2222-4222-8222-000000000001", code: "IMH-EC-01", title: "Irish Potato & Horticulture Cold-Chain Expansion", description: "Reduce post-harvest losses across high-altitude farming sectors through aggregation and cold storage facilities.", pillar: "ECONOMIC", fiscal_year: "2026/2027", lead_unit: "Agriculture & Livestock Unit", target_imirenge: ["Bugeshi", "Busasamana", "Mudende", "Cyanzarwe"], indicator: "Tonnes of produce aggregated via certified cold rooms", unit: "tonnes", baseline_value: 4200, target_value: 9500, achieved_value: 6840, progress_pct: 72, planned_budget: 980000000, status: "On Track", q1_target: "1,800 t", q2_target: "4,200 t", q3_target: "7,000 t", q4_target: "9,500 t" },
      { id: "22222222-2222-4222-8222-000000000002", code: "IMH-EC-02", title: "Off-Farm Jobs & Tourism SME Growth", description: "Expand formal employment in Lake Kivu hospitality, agro-processing, and cross-border logistics.", pillar: "ECONOMIC", fiscal_year: "2026/2027", lead_unit: "BDE & Trade Unit", target_imirenge: ["Gisenyi", "Nyamyumba", "Rubavu", "Rugerero"], indicator: "New formal off-farm jobs created", unit: "jobs", baseline_value: 3100, target_value: 6000, achieved_value: 3960, progress_pct: 66, planned_budget: 740000000, status: "On Track", q1_target: "1,200 jobs", q2_target: "2,800 jobs", q3_target: "4,500 jobs", q4_target: "6,000 jobs" },
      { id: "22222222-2222-4222-8222-000000000003", code: "IMH-EC-03", title: "Feeder Roads & Market Shed Rehabilitation", description: "Improve rural-to-urban market connectivity for coffee, dairy, and produce cooperatives.", pillar: "ECONOMIC", fiscal_year: "2026/2027", lead_unit: "Infrastructure & One Stop Center", target_imirenge: ["Kanama", "Kanzenze", "Mudende"], indicator: "Kilometers of feeder roads upgraded", unit: "km", baseline_value: 14, target_value: 38, achieved_value: 17, progress_pct: 44.7, planned_budget: 1320000000, status: "At Risk", q1_target: "8 km", q2_target: "18 km", q3_target: "28 km", q4_target: "38 km" },
      { id: "22222222-2222-4222-8222-000000000004", code: "IMH-SO-01", title: "Clean Water Access in Rural Imirenge", description: "Extend piped potable water kiosks and school WASH stations to underserved northern sectors.", pillar: "SOCIAL", fiscal_year: "2026/2027", lead_unit: "Water & Sanitation Unit", target_imirenge: ["Bugeshi", "Kanzenze", "Cyanzarwe", "Mudende"], indicator: "New households connected to clean water", unit: "households", baseline_value: 2400, target_value: 8200, achieved_value: 6970, progress_pct: 85, planned_budget: 1450000000, status: "On Track", q1_target: "1,800 HH", q2_target: "3,900 HH", q3_target: "6,100 HH", q4_target: "8,200 HH" },
      { id: "22222222-2222-4222-8222-000000000005", code: "IMH-SO-02", title: "Youth TVET & Digital Employability", description: "Equip Rubavu youth with market-ready vocational, hospitality, and ICT skills linked to employers.", pillar: "SOCIAL", fiscal_year: "2026/2027", lead_unit: "Education & Youth Unit", target_imirenge: ["Rugerero", "Nyundo", "Kanama", "Nyakiriba", "Gisenyi"], indicator: "Youth graduating certified TVET/ICT cohorts", unit: "graduates", baseline_value: 680, target_value: 1600, achieved_value: 1184, progress_pct: 74, planned_budget: 520000000, status: "On Track", q1_target: "350", q2_target: "780", q3_target: "1,200", q4_target: "1,600" },
      { id: "22222222-2222-4222-8222-000000000006", code: "IMH-SO-03", title: "Stunting Reduction & Maternal Nutrition", description: "Strengthen ECD centers, community kitchen gardens, and maternal health follow-ups.", pillar: "SOCIAL", fiscal_year: "2026/2027", lead_unit: "Health & Social Protection Unit", target_imirenge: ["Nyundo", "Kanama", "Nyakiriba", "Rugerero", "Nyamyumba"], indicator: "Active model ECD & nutrition centers", unit: "centers", baseline_value: 18, target_value: 36, achieved_value: 33, progress_pct: 91.7, planned_budget: 460000000, status: "Achieved", q1_target: "22", q2_target: "28", q3_target: "32", q4_target: "36" },
      { id: "22222222-2222-4222-8222-000000000007", code: "IMH-GV-01", title: "Citizen Satisfaction & Digital Public Services", description: "Increase digital service uptake and transparent participatory budgeting across all 12 sectors.", pillar: "GOVERNANCE", fiscal_year: "2026/2027", lead_unit: "Good Governance Unit", target_imirenge: ["Gisenyi", "Rubavu", "Kanama", "Kanzenze", "Rugerero"], indicator: "Town-hall accountability dialogues conducted", unit: "dialogues", baseline_value: 24, target_value: 48, achieved_value: 31, progress_pct: 64.6, planned_budget: 290000000, status: "On Track", q1_target: "12", q2_target: "24", q3_target: "36", q4_target: "48" },
      { id: "22222222-2222-4222-8222-000000000008", code: "IMH-GV-02", title: "Safe & Streamlined Cross-Border Trade Governance", description: "Reduce informal border bottlenecks and protect small-scale women cross-border traders.", pillar: "GOVERNANCE", fiscal_year: "2026/2027", lead_unit: "District Executive Secretariat", target_imirenge: ["Gisenyi", "Rubavu", "Busasamana"], indicator: "Cross-border traders trained in compliance & digital ID", unit: "traders", baseline_value: 1100, target_value: 3200, achieved_value: 1216, progress_pct: 38, planned_budget: 410000000, status: "Behind", q1_target: "600", q2_target: "1,400", q3_target: "2,300", q4_target: "3,200" },
    ],
    partner_action_plans: [
      { id: "33333333-3333-4333-8333-000000000001", partner_id: "11111111-1111-4111-8111-000000000001", title: "Solar Cold-Room Network Rollout", objective: "Install 4 solar-powered cold storage hubs serving potato cooperatives.", cluster: "ECONOMIC", imirenge: ["Bugeshi", "Busasamana", "Mudende"], fiscal_year: "2026/2027", quarter: "Q3", indicator: "Cold-room storage capacity", unit: "tonnes", target_value: 4000, achieved_value: 3120, progress_pct: 78, planned_budget: 290000000, spent_budget: 218000000, status: "On Track", remarks: "3 of 4 units commissioned; final commissioning in Mudende next month." },
      { id: "33333333-3333-4333-8333-000000000002", partner_id: "11111111-1111-4111-8111-000000000002", title: "PSF Member Business Formalization & Export Drive", objective: "Onboard 450 local SMEs into formal tax, digital payment, and export networks.", cluster: "ECONOMIC", imirenge: ["Gisenyi", "Rubavu", "Rugerero"], fiscal_year: "2026/2027", quarter: "Annual", indicator: "SMEs formalized & onboarded", unit: "SMEs", target_value: 450, achieved_value: 338, progress_pct: 75.1, planned_budget: 185000000, spent_budget: 129000000, status: "On Track", remarks: "Strong uptake among Gisenyi border retail and Nyamyumba tourism vendors." },
      { id: "33333333-3333-4333-8333-000000000003", partner_id: "11111111-1111-4111-8111-000000000003", title: "Lake Kivu Hospitality Apprenticeship Cohort", objective: "Train and place 320 youth into lakeside hotel and culinary jobs.", cluster: "ECONOMIC", imirenge: ["Gisenyi", "Nyamyumba", "Rubavu"], fiscal_year: "2026/2027", quarter: "Q2", indicator: "Apprentices placed in jobs", unit: "youth", target_value: 320, achieved_value: 240, progress_pct: 75, planned_budget: 340000000, spent_budget: 255000000, status: "On Track", remarks: "78% retention rate after 6 months." },
      { id: "33333333-3333-4333-8333-000000000004", partner_id: "11111111-1111-4111-8111-000000000004", title: "Youth Digital & Plumbing TVET Bootcamp", objective: "Deliver accredited 6-month TVET & coding tracks with industry mentors.", cluster: "SOCIAL", imirenge: ["Rugerero", "Nyundo", "Kanama"], fiscal_year: "2026/2027", quarter: "Q3", indicator: "Youth certified", unit: "graduates", target_value: 650, achieved_value: 507, progress_pct: 78, planned_budget: 198000000, spent_budget: 152000000, status: "On Track", remarks: "Employer showcase planned at Rubavu Innovation Hub." },
      { id: "33333333-3333-4333-8333-000000000005", partner_id: "11111111-1111-4111-8111-000000000005", title: "Northern Highland Clean Water Extension", objective: "Construct 28km pipeline and 42 public standpipes with school WASH blocks.", cluster: "SOCIAL", imirenge: ["Bugeshi", "Kanzenze", "Cyanzarwe", "Mudende"], fiscal_year: "2026/2027", quarter: "Q4", indicator: "Households served", unit: "households", target_value: 4800, achieved_value: 4224, progress_pct: 88, planned_budget: 920000000, spent_budget: 765000000, status: "On Track", remarks: "Hydro-testing completed in Cyanzarwe and Bugeshi." },
      { id: "33333333-3333-4333-8333-000000000006", partner_id: "11111111-1111-4111-8111-000000000006", title: "Community ECD & Maternal Nutrition Program", objective: "Equip 14 faith-hosted ECD centers with balanced feeding kits.", cluster: "SOCIAL", imirenge: ["Nyundo", "Kanama", "Nyakiriba"], fiscal_year: "2026/2027", quarter: "Q2", indicator: "ECD centers operational", unit: "centers", target_value: 14, achieved_value: 14, progress_pct: 100, planned_budget: 145000000, spent_budget: 141000000, status: "Completed", remarks: "All 14 centers verified by District Health Unit." },
      { id: "33333333-3333-4333-8333-000000000007", partner_id: "11111111-1111-4111-8111-000000000007", title: "Open Budget Citizen Dialogues", objective: "Facilitate quarterly participatory budgeting town halls across 4 sectors.", cluster: "GOVERNANCE", imirenge: ["Gisenyi", "Rubavu", "Kanama", "Kanzenze"], fiscal_year: "2026/2027", quarter: "Q3", indicator: "Town-hall forums held", unit: "dialogues", target_value: 24, achieved_value: 16, progress_pct: 66.7, planned_budget: 118000000, spent_budget: 82000000, status: "On Track", remarks: "High turnout from women & youth representatives." },
      { id: "33333333-3333-4333-8333-000000000008", partner_id: "11111111-1111-4111-8111-000000000008", title: "Women Cross-Border Trader Compliance Clinic", objective: "Train 1,800 traders on simplified trade regime, customs tariffs, and safety.", cluster: "GOVERNANCE", imirenge: ["Gisenyi", "Rubavu", "Busasamana"], fiscal_year: "2026/2027", quarter: "Q2", indicator: "Traders trained", unit: "traders", target_value: 1800, achieved_value: 792, progress_pct: 44, planned_budget: 360000000, spent_budget: 174000000, status: "At Risk", remarks: "Delays due to temporary border checkpoint refurbishment." },
      { id: "33333333-3333-4333-8333-000000000009", partner_id: "11111111-1111-4111-8111-000000000009", title: "Coffee & Dairy Feeder Access Co-Investment", objective: "Co-finance gravel upgrades around 3 collection centers to cut transport times.", cluster: "ECONOMIC", imirenge: ["Mudende", "Kanama", "Kanzenze"], fiscal_year: "2026/2027", quarter: "Q3", indicator: "Collection access roads improved", unit: "km", target_value: 12, achieved_value: 4.8, progress_pct: 40, planned_budget: 265000000, spent_budget: 110000000, status: "Delayed", remarks: "Heavy rain slowed culvert drainage works." },
      { id: "33333333-3333-4333-8333-000000000010", partner_id: "11111111-1111-4111-8111-000000000010", title: "Youth E-Service Onboarding Hubs", objective: "Assist citizens with Irembo digital service requests and feedback portals.", cluster: "GOVERNANCE", imirenge: ["Gisenyi", "Rugerero", "Nyundo"], fiscal_year: "2026/2027", quarter: "Q1", indicator: "Citizens assisted", unit: "citizens", target_value: 2000, achieved_value: 980, progress_pct: 49, planned_budget: 62000000, spent_budget: 31000000, status: "On Track", remarks: "Awaiting formal collaboration letter renewal." },
      { id: "33333333-3333-4333-8333-000000000011", partner_id: "11111111-1111-4111-8111-000000000011", title: "Artisan Cooperative Export Packaging Lab", objective: "Equip women artisans with quality control and lakeside retail kiosks.", cluster: "SOCIAL", imirenge: ["Nyamyumba", "Rubavu", "Nyakiriba"], fiscal_year: "2026/2027", quarter: "Q4", indicator: "Artisans trained & stocked", unit: "artisans", target_value: 220, achieved_value: 165, progress_pct: 75, planned_budget: 94000000, spent_budget: 68000000, status: "On Track", remarks: "Sample line featured at Rubavu Trade Fair." },
      { id: "33333333-3333-4333-8333-000000000012", partner_id: "11111111-1111-4111-8111-000000000012", title: "Community Mediation & Peace Committees", objective: "Support parish-level dispute resolution workshops linked to Abunzi.", cluster: "GOVERNANCE", imirenge: ["Gisenyi", "Bugeshi", "Busasamana"], fiscal_year: "2026/2027", quarter: "Annual", indicator: "Mediation sessions held", unit: "sessions", target_value: 36, achieved_value: 21, progress_pct: 58.3, planned_budget: 86000000, spent_budget: 49000000, status: "At Risk", remarks: "Pending renewal of expired collaboration letter." },
    ],
    action_plan_linkages: [
      { id: "44444444-4444-4444-8444-000000000001", partner_action_plan_id: "33333333-3333-4333-8333-000000000001", district_imihigo_id: "22222222-2222-4222-8222-000000000001", alignment_type: "Direct Contribution", contribution_amount: 290000000, target_contribution: "4,000 tonnes cold-chain capacity", status: "Verified", notes: "Primary cooperative delivery partner for IMH-EC-01." },
      { id: "44444444-4444-4444-8444-000000000002", partner_action_plan_id: "33333333-3333-4333-8333-000000000002", district_imihigo_id: "22222222-2222-4222-8222-000000000002", alignment_type: "Co-Funded", contribution_amount: 185000000, target_contribution: "450 formalized SMEs generating ~1,100 jobs", status: "Active", notes: "Private sector mobilization aligned with District BDE unit." },
      { id: "44444444-4444-4444-8444-000000000003", partner_action_plan_id: "33333333-3333-4333-8333-000000000003", district_imihigo_id: "22222222-2222-4222-8222-000000000002", alignment_type: "Direct Contribution", contribution_amount: 340000000, target_contribution: "320 lakeside hospitality placements", status: "Verified", notes: "Covers youth hospitality sub-target." },
      { id: "44444444-4444-4444-8444-000000000004", partner_action_plan_id: "33333333-3333-4333-8333-000000000003", district_imihigo_id: "22222222-2222-4222-8222-000000000005", alignment_type: "Complementary", contribution_amount: 110000000, target_contribution: "Industry host sites for TVET apprentices", status: "Active", notes: "Cross-pillar link from Economic to Social TVET cohort." },
      { id: "44444444-4444-4444-8444-000000000005", partner_action_plan_id: "33333333-3333-4333-8333-000000000004", district_imihigo_id: "22222222-2222-4222-8222-000000000005", alignment_type: "Direct Contribution", contribution_amount: 198000000, target_contribution: "650 TVET/ICT youth graduates", status: "Verified", notes: "Accredited cohorts verified quarterly." },
      { id: "44444444-4444-4444-8444-000000000006", partner_action_plan_id: "33333333-3333-4333-8333-000000000005", district_imihigo_id: "22222222-2222-4222-8222-000000000004", alignment_type: "Direct Contribution", contribution_amount: 920000000, target_contribution: "4,800 rural households connected", status: "Verified", notes: "Major anchor INGO contribution for IMH-SO-01." },
      { id: "44444444-4444-4444-8444-000000000007", partner_action_plan_id: "33333333-3333-4333-8333-000000000006", district_imihigo_id: "22222222-2222-4222-8222-000000000006", alignment_type: "Direct Contribution", contribution_amount: 145000000, target_contribution: "14 operational ECD & nutrition centers", status: "Completed", notes: "Delivered ahead of Q3 review." },
      { id: "44444444-4444-4444-8444-000000000008", partner_action_plan_id: "33333333-3333-4333-8333-000000000007", district_imihigo_id: "22222222-2222-4222-8222-000000000007", alignment_type: "Technical Support", contribution_amount: 118000000, target_contribution: "24 citizen accountability town halls", status: "Active", notes: "Co-hosted with sector executive secretaries." },
      { id: "44444444-4444-4444-8444-000000000009", partner_action_plan_id: "33333333-3333-4333-8333-000000000008", district_imihigo_id: "22222222-2222-4222-8222-000000000008", alignment_type: "Direct Contribution", contribution_amount: 360000000, target_contribution: "1,800 cross-border traders trained", status: "Active", notes: "Flagged for acceleration in Q3 steering meeting." },
      { id: "44444444-4444-4444-8444-000000000010", partner_action_plan_id: "33333333-3333-4333-8333-000000000009", district_imihigo_id: "22222222-2222-4222-8222-000000000003", alignment_type: "Co-Funded", contribution_amount: 265000000, target_contribution: "12km collection center feeder access", status: "Active", notes: "Drainage culverts under review." },
      { id: "44444444-4444-4444-8444-000000000011", partner_action_plan_id: "33333333-3333-4333-8333-000000000010", district_imihigo_id: "22222222-2222-4222-8222-000000000007", alignment_type: "Complementary", contribution_amount: 62000000, target_contribution: "2,000 citizens onboarded to digital services", status: "Active", notes: "Subject to MoU completion." },
      { id: "44444444-4444-4444-8444-000000000012", partner_action_plan_id: "33333333-3333-4333-8333-000000000011", district_imihigo_id: "22222222-2222-4222-8222-000000000002", alignment_type: "Complementary", contribution_amount: 94000000, target_contribution: "220 women artisans entering formal tourism retail", status: "Active", notes: "Links artisan union to Lake Kivu tourism market." },
    ],
    members: [
      { id: "55555555-5555-4555-8555-000000000001", member_code: "PSF-RBV-0001", first_name: "Aline", last_name: "Mukamana", email: "aline.mukamana@member.example.rw", phone: "+250 788 000 201", place_of_working: "Kivu Crest Hotel, Gisenyi", occupation: "General Manager", sector: "Gisenyi", business_category: "Hospitality & Tourism", partner_id: "11111111-1111-4111-8111-000000000003", user_id: "77777777-7777-4777-8777-000000000003", membership_status: "Active", annual_dues: 250000, joined_at: "2024-02-14" },
      { id: "55555555-5555-4555-8555-000000000002", member_code: "PSF-RBV-0002", first_name: "Jean Claude", last_name: "Niyonzima", email: "jc.niyonzima@member.example.rw", phone: "+250 788 000 202", place_of_working: "Petite Barriere Logistics Ltd", occupation: "Managing Director", sector: "Rubavu", business_category: "Cross-Border Trade", partner_id: "11111111-1111-4111-8111-000000000002", user_id: null, membership_status: "Active", annual_dues: 200000, joined_at: "2024-05-03" },
      { id: "55555555-5555-4555-8555-000000000003", member_code: "PSF-RBV-0003", first_name: "Chantal", last_name: "Uwase", email: "chantal.uwase@member.example.rw", phone: "+250 788 000 203", place_of_working: "Bugeshi Highland Agro Mart", occupation: "Agro-Dealer Owner", sector: "Bugeshi", business_category: "Agribusiness", partner_id: "11111111-1111-4111-8111-000000000001", user_id: null, membership_status: "Active", annual_dues: 120000, joined_at: "2024-08-21" },
      { id: "55555555-5555-4555-8555-000000000004", member_code: "PSF-RBV-0004", first_name: "David", last_name: "Kagabo", email: "david.kagabo@member.example.rw", phone: "+250 788 000 204", place_of_working: "Nyamyumba Breeze Resort", occupation: "Hospitality Director", sector: "Nyamyumba", business_category: "Hospitality & Tourism", partner_id: "11111111-1111-4111-8111-000000000003", user_id: null, membership_status: "Active", annual_dues: 250000, joined_at: "2025-01-10" },
      { id: "55555555-5555-4555-8555-000000000005", member_code: "PSF-RBV-0005", first_name: "Sandrine", last_name: "Iradukunda", email: "sandrine.i@member.example.rw", phone: "+250 788 000 205", place_of_working: "Rubavu Modern Hardware", occupation: "Procurement Lead", sector: "Rugerero", business_category: "Construction & Hardware", partner_id: "11111111-1111-4111-8111-000000000002", user_id: null, membership_status: "Active", annual_dues: 150000, joined_at: "2025-03-18" },
      { id: "55555555-5555-4555-8555-000000000006", member_code: "PSF-RBV-0006", first_name: "Olivier", last_name: "Bizimana", email: "olivier.biz@member.example.rw", phone: "+250 788 000 206", place_of_working: "Virunga Coffee Roasters", occupation: "Operations Manager", sector: "Mudende", business_category: "Manufacturing & Processing", partner_id: "11111111-1111-4111-8111-000000000009", user_id: null, membership_status: "Active", annual_dues: 180000, joined_at: "2025-06-05" },
      { id: "55555555-5555-4555-8555-000000000007", member_code: "PSF-RBV-0007", first_name: "Esperance", last_name: "Mutesi", email: "esperance.m@member.example.rw", phone: "+250 788 000 207", place_of_working: "Gisenyi Lakefront Pharmacy", occupation: "Lead Pharmacist", sector: "Gisenyi", business_category: "Healthcare & Retail", partner_id: "11111111-1111-4111-8111-000000000002", user_id: null, membership_status: "Active", annual_dues: 150000, joined_at: "2025-09-12" },
      { id: "55555555-5555-4555-8555-000000000008", member_code: "PSF-RBV-0008", first_name: "Thierry", last_name: "Manzi", email: "thierry.manzi@member.example.rw", phone: "+250 788 000 208", place_of_working: "Nyundo Craft & Print Studio", occupation: "Founder", sector: "Nyundo", business_category: "Creative & ICT Services", partner_id: "11111111-1111-4111-8111-000000000011", user_id: null, membership_status: "Pending", annual_dues: 120000, joined_at: "2026-04-02" },
      { id: "55555555-5555-4555-8555-000000000009", member_code: "PSF-RBV-0009", first_name: "Vestine", last_name: "Nyiransabimana", email: "vestine.n@member.example.rw", phone: "+250 788 000 209", place_of_working: "Kanama Fresh Dairy Hub", occupation: "Cooperative Chair", sector: "Kanama", business_category: "Agribusiness", partner_id: "11111111-1111-4111-8111-000000000009", user_id: null, membership_status: "Active", annual_dues: 120000, joined_at: "2026-07-15" },
      { id: "55555555-5555-4555-8555-000000000010", member_code: "PSF-RBV-0010", first_name: "Innocent", last_name: "Twagirimana", email: "innocent.t@member.example.rw", phone: "+250 788 000 210", place_of_working: "Nyakiriba Auto Tech Garage", occupation: "Master Technician", sector: "Nyakiriba", business_category: "Transport & Automotive", partner_id: "11111111-1111-4111-8111-000000000002", user_id: null, membership_status: "Active", annual_dues: 120000, joined_at: "2026-09-01" },
    ],
    contributions: [
      { id: "66666666-6666-4666-8666-000000000001", receipt_number: "RBV-PSF-2026-0001", member_id: "55555555-5555-4555-8555-000000000001", amount: 250000, currency: "RWF", payment_method: "ATM_CARD", payment_purpose: "Annual Membership Dues", fiscal_year: "2026/2027", provider_mode: "sandbox", provider_name: "Simulated Card Gateway", external_ref: "SIM-CARD-9A1B2C", payment_token: "tok_sim_7a91c3d2", instrument_brand: "Visa", instrument_last4: "4242", payer_masked_phone: null, status: "completed", failure_reason: null, paid_at: "2026-07-08T09:30:00Z", created_at: "2026-07-08T09:28:00Z" },
      { id: "66666666-6666-4666-8666-000000000002", receipt_number: "RBV-PSF-2026-0002", member_id: "55555555-5555-4555-8555-000000000002", amount: 200000, currency: "RWF", payment_method: "MTN_MOMO", payment_purpose: "Annual Membership Dues", fiscal_year: "2026/2027", provider_mode: "sandbox", provider_name: "Simulated MTN MoMo", external_ref: "SIM-MOMO-4D5E6F", payment_token: "tok_sim_momo82a1", instrument_brand: "MTN MoMo", instrument_last4: "0202", payer_masked_phone: "+250 78• ••• 202", status: "completed", failure_reason: null, paid_at: "2026-07-19T11:15:00Z", created_at: "2026-07-19T11:14:00Z" },
      { id: "66666666-6666-4666-8666-000000000003", receipt_number: "RBV-PSF-2026-0003", member_id: "55555555-5555-4555-8555-000000000003", amount: 120000, currency: "RWF", payment_method: "AIRTEL_MONEY", payment_purpose: "Annual Membership Dues", fiscal_year: "2026/2027", provider_mode: "sandbox", provider_name: "Simulated Airtel Money", external_ref: "SIM-AIRT-1X2Y3Z", payment_token: "tok_sim_airt19b4", instrument_brand: "Airtel Money", instrument_last4: "0203", payer_masked_phone: "+250 73• ••• 203", status: "completed", failure_reason: null, paid_at: "2026-08-04T14:40:00Z", created_at: "2026-08-04T14:39:00Z" },
      { id: "66666666-6666-4666-8666-000000000004", receipt_number: "RBV-PSF-2026-0004", member_id: "55555555-5555-4555-8555-000000000004", amount: 250000, currency: "RWF", payment_method: "ATM_CARD", payment_purpose: "Annual Membership Dues", fiscal_year: "2026/2027", provider_mode: "sandbox", provider_name: "Simulated Card Gateway", external_ref: "SIM-CARD-3K8L2P", payment_token: "tok_sim_mc55d90e", instrument_brand: "Mastercard", instrument_last4: "5100", payer_masked_phone: null, status: "completed", failure_reason: null, paid_at: "2026-08-22T10:05:00Z", created_at: "2026-08-22T10:04:00Z" },
      { id: "66666666-6666-4666-8666-000000000005", receipt_number: "RBV-PSF-2026-0005", member_id: "55555555-5555-4555-8555-000000000005", amount: 150000, currency: "RWF", payment_method: "MTN_MOMO", payment_purpose: "Trade Fair Sponsorship", fiscal_year: "2026/2027", provider_mode: "sandbox", provider_name: "Simulated MTN MoMo", external_ref: "SIM-MOMO-8Q7W6E", payment_token: "tok_sim_momo33c7", instrument_brand: "MTN MoMo", instrument_last4: "0205", payer_masked_phone: "+250 78• ••• 205", status: "completed", failure_reason: null, paid_at: "2026-09-14T16:22:00Z", created_at: "2026-09-14T16:20:00Z" },
      { id: "66666666-6666-4666-8666-000000000006", receipt_number: "RBV-PSF-2026-0006", member_id: "55555555-5555-4555-8555-000000000006", amount: 180000, currency: "RWF", payment_method: "MTN_MOMO", payment_purpose: "Annual Membership Dues", fiscal_year: "2026/2027", provider_mode: "sandbox", provider_name: "Simulated MTN MoMo", external_ref: "SIM-MOMO-5R4T3Y", payment_token: "tok_sim_momo91e2", instrument_brand: "MTN MoMo", instrument_last4: "0206", payer_masked_phone: "+250 78• ••• 206", status: "completed", failure_reason: null, paid_at: "2026-10-03T08:45:00Z", created_at: "2026-10-03T08:43:00Z" },
      { id: "66666666-6666-4666-8666-000000000007", receipt_number: "RBV-PSF-2026-0007", member_id: "55555555-5555-4555-8555-000000000007", amount: 150000, currency: "RWF", payment_method: "AIRTEL_MONEY", payment_purpose: "Annual Membership Dues", fiscal_year: "2026/2027", provider_mode: "sandbox", provider_name: "Simulated Airtel Money", external_ref: "SIM-AIRT-9U8I7O", payment_token: "tok_sim_airt44f1", instrument_brand: "Airtel Money", instrument_last4: "0207", payer_masked_phone: "+250 73• ••• 207", status: "completed", failure_reason: null, paid_at: "2026-10-27T13:10:00Z", created_at: "2026-10-27T13:09:00Z" },
      { id: "66666666-6666-4666-8666-000000000008", receipt_number: "RBV-PSF-2026-0008", member_id: "55555555-5555-4555-8555-000000000009", amount: 120000, currency: "RWF", payment_method: "MTN_MOMO", payment_purpose: "Annual Membership Dues", fiscal_year: "2026/2027", provider_mode: "sandbox", provider_name: "Simulated MTN MoMo", external_ref: "SIM-MOMO-2Z3X4C", payment_token: "tok_sim_momo67g8", instrument_brand: "MTN MoMo", instrument_last4: "0209", payer_masked_phone: "+250 78• ••• 209", status: "completed", failure_reason: null, paid_at: "2026-11-11T15:02:00Z", created_at: "2026-11-11T15:00:00Z" },
      { id: "66666666-6666-4666-8666-000000000009", receipt_number: "RBV-PSF-2026-0009", member_id: "55555555-5555-4555-8555-000000000010", amount: 120000, currency: "RWF", payment_method: "AIRTEL_MONEY", payment_purpose: "Annual Membership Dues", fiscal_year: "2026/2027", provider_mode: "sandbox", provider_name: "Simulated Airtel Money", external_ref: "SIM-AIRT-6V7B8N", payment_token: "tok_sim_airt05h3", instrument_brand: "Airtel Money", instrument_last4: "0210", payer_masked_phone: "+250 73• ••• 210", status: "completed", failure_reason: null, paid_at: "2026-11-29T10:18:00Z", created_at: "2026-11-29T10:17:00Z" },
      { id: "66666666-6666-4666-8666-000000000010", receipt_number: "RBV-PSF-2026-0010", member_id: "55555555-5555-4555-8555-000000000008", amount: 120000, currency: "RWF", payment_method: "MTN_MOMO", payment_purpose: "Annual Membership Dues", fiscal_year: "2026/2027", provider_mode: "sandbox", provider_name: "Simulated MTN MoMo", external_ref: "SIM-MOMO-PENDING1", payment_token: "tok_sim_momo11p0", instrument_brand: "MTN MoMo", instrument_last4: "0208", payer_masked_phone: "+250 78• ••• 208", status: "pending", failure_reason: null, paid_at: null, created_at: "2026-12-10T12:00:00Z" },
    ],
    audit_logs: [
      { id: "88888888-8888-4888-8888-000000000001", actor_id: null, actor_email: "system@rubavu-jadf.example.rw", action: "SCHEMA_INIT", entity_type: "system", entity_id: "rubavu_psf", summary: "Initialized unified Rubavu JADF Icyerekezo & PSF portal data for FY 2026/2027.", created_at: "2026-07-01T08:00:00Z" },
      { id: "88888888-8888-4888-8888-000000000002", actor_id: null, actor_email: "system@rubavu-jadf.example.rw", action: "LINKAGE_VERIFIED", entity_type: "linkage", entity_id: "44444444-4444-4444-8444-000000000006", summary: "Verified Water for Western Hills alignment with IMH-SO-01 (RWF 920M).", created_at: "2026-09-18T10:30:00Z" },
      { id: "88888888-8888-4888-8888-000000000003", actor_id: null, actor_email: "system@rubavu-jadf.example.rw", action: "PAYMENT_CONFIRMED", entity_type: "contribution", entity_id: "RBV-PSF-2026-0009", summary: "Recorded Airtel Money sandbox contribution RBV-PSF-2026-0009 (RWF 120,000).", created_at: "2026-11-29T10:18:00Z" },
    ],
  };
}

const g = globalThis as unknown as { __rubavuDemoDb?: DemoDatabase };

export function getDemoDb(): DemoDatabase {
  if (!g.__rubavuDemoDb) {
    g.__rubavuDemoDb = seedDemoDatabase();
  }
  return g.__rubavuDemoDb;
}
