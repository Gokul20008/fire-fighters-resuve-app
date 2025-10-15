export interface EmergencyNumber {
  Service: string;
  Phone: string;
  Category: string;
  Notes: string;
}

export interface CyberCellOfficer {
  State: string;
  OfficerName: string;
  Rank: string;
  Email: string;
  ADGOfficerName: string;
  ADGRank: string;
  ADGContact: string;
  ADGEmail: string;
}

export const emergencyNumbers: EmergencyNumber[] = [
  { Service: "Control Room", Phone: "0471-2730067", Category: "State Control", Notes: "" },
  { Service: "Media Center", Phone: "0471-2730087", Category: "Media", Notes: "" },
  { Service: "National Emergency Number", Phone: "112", Category: "National", Notes: "" },
  { Service: "Police", Phone: "100", Category: "Police", Notes: "" },
  { Service: "Fire", Phone: "101", Category: "Fire", Notes: "" },
  { Service: "Ambulance", Phone: "102", Category: "Health", Notes: "" },
  { Service: "Disaster Management Services", Phone: "0471-2730045", Category: "Disaster", Notes: "" },
  { Service: "Women Helpline", Phone: "1091", Category: "Women", Notes: "" },
  { Service: "Women Helpline – Domestic Abuse", Phone: "181", Category: "Women", Notes: "" },
  { Service: "Aids Helpline", Phone: "1097", Category: "Health", Notes: "" },
  { Service: "Crime Stopper", Phone: "1090", Category: "Police", Notes: "" },
  { Service: "Railway Police Alert", Phone: "9846200100", Category: "Railway", Notes: "" },
  { Service: "Highway Alert", Phone: "9846100100", Category: "Highway", Notes: "" },
  { Service: "Road Accident Emergency Service", Phone: "108", Category: "Health", Notes: "" },
  { Service: "SMS Center", Phone: "9497900000", Category: "Communication", Notes: "" },
  { Service: "Children In Difficult Situation", Phone: "1098", Category: "Child", Notes: "" },
  { Service: "Central Vigilance Commission", Phone: "1964", Category: "Govt.", Notes: "" },
  { Service: "Tourist Alert", Phone: "9846300100", Category: "Tourist", Notes: "" },
  { Service: "Pink Petrol", Phone: "1515", Category: "Safety", Notes: "" },
  { Service: "District Emergency operation center", Phone: "0471-2730045", Category: "District Control", Notes: "" }
];

export const cyberCellOfficers: CyberCellOfficer[] = [
  { State: "ANDAMAN & NICOBAR", OfficerName: "Sh. Jitendra Kumar Meena", Rank: "IPS, SSP (CID)", Email: "spcid.and@nic.in", ADGOfficerName: "Smt. Sindhu Pillai A", ADGRank: "IPS, DIGP(Intl.)", ADGContact: "03192-232334", ADGEmail: "igp.and@nic.in" },
  { State: "ANDHRA PRADESH", OfficerName: "Mrs Krishna Prasanna Kumari", Rank: "Superintendent of Police", Email: "cybercrimes1930@cid.appolice.gov.in", ADGOfficerName: "SP Cyber Crimes, CID", ADGRank: "Superintendent of Police", ADGContact: "8331043255", ADGEmail: "cybercrimescid@ap.gov.in" },
  { State: "ARUNACHAL PRADESH", OfficerName: "Sh. Rohit Rajbir Singh", Rank: "IPS, S.P (Crime & SIT)", Email: "spsit@arupol.nic.in", ADGOfficerName: "Sh. Take Ringu", ADGRank: "IPS, IGP (Crime)", ADGContact: "9436040703", ADGEmail: "takeringu@ips.gov.in" },
  { State: "ASSAM", OfficerName: "Mrs. Indrani Baruah", Rank: "IPS, DIGP", Email: "digpcid@assampolice.gov.in", ADGOfficerName: "Sh. Debaraj Upadhaya", ADGRank: "IPS, IGP, CID", ADGContact: "0361-2521618", ADGEmail: "igpcid@assampolice.gov.in" },
  { State: "BIHAR", OfficerName: "Shri. Sushil Kumar", Rank: "IPS, SP Cyber", Email: "cybercell-bih@nic.in", ADGOfficerName: "Shri. Rajesh Tripathi", ADGRank: "SSP", ADGContact: "0612-2238098", ADGEmail: "cybercell-bih@nic.in" },
  { State: "CHANDIGARH", OfficerName: "Ms. Geetanjali Khandelwal", Rank: "IPS, SP/Cyber Crime(Nodal Officer)", Email: "dspccic.chd@nic.in", ADGOfficerName: "Sh. Raj Kumar Singh", ADGRank: "IPS, IGP-UT", ADGContact: "0172-2700056", ADGEmail: "dig-chd@nic.in" },
  { State: "CHHATTISGARH", OfficerName: "Sh. Kavi Gupta", Rank: "AIG", Email: "aigtech-phq.cg@gov.in", ADGOfficerName: "Shri Girija Shankar Jaiswal", ADGRank: "DIG(Technical Services)", ADGContact: "0771-2511989", ADGEmail: "girijashankar.ips.@gov.in" },
  { State: "DADRA & NAGAR HAVELI AND DAMAN & DIU", OfficerName: "Shri Amit Sharma", Rank: "IPS, SP", Email: "phq-dd@nic.in", ADGOfficerName: "Sh. Vikramjit Singh", ADGRank: "IPS, DIGP", ADGContact: "0260-2220140", ADGEmail: "digp-daman-dd@nic.in" },
  { State: "DELHI", OfficerName: "Sh. Hemant Tiwari", Rank: "IPS, DCP/IFSO", Email: "ncrp.delhi@delhipolice.gov.in", ADGOfficerName: "Sh. Rajneesh Gupta", ADGRank: "IPS, JT.CP, IFSO Special Cell", ADGContact: "011-20892633", ADGEmail: "jointcp.ifsosplcell@delhipolice.gov.in" },
  { State: "GOA", OfficerName: "Sh.Nidhin Valsan", Rank: "IPS, SP Cyber Crime", Email: "spcyber@goapolice.gov.in", ADGOfficerName: "Sh. Paramaditya", ADGRank: "DIGP", ADGContact: "0832-2420883", ADGEmail: "digpgoa@goapolice.gov.in" },
  { State: "GUJARAT", OfficerName: "Shri. Vivek Bheda", Rank: "Superintendent of Police", Email: "cc-cid@gujarat.gov.in", ADGOfficerName: "Sh. S.G. Trivedi", ADGRank: "IGP", ADGContact: "079-23250798", ADGEmail: "cc-cid@gujarat.gov.in" },
  { State: "HARYANA", OfficerName: "Amit Dahiya", Rank: "HPS, SP Cyber", Email: "dspscbggn@gmail.com", ADGOfficerName: "Sh. Hamid Akhtar", ADGRank: "IPS, DIG SCB-I", ADGContact: "0172-2524058", ADGEmail: "spcybercrimephq.pol@hry.gov.in" },
  { State: "HIMACHAL PRADESH", OfficerName: "IPS Mohit Chawla", Rank: "DIG", Email: "dig-cybercr-hp@nic.in", ADGOfficerName: "Sh. D. K. Chaudhary", ADGRank: "DIGP/Crime", ADGContact: "0177-2620331", ADGEmail: "adgp-cid-hp@nic.in" },
  { State: "JAMMU & KASHMIR", OfficerName: "Sh Arun Kumar Choudhary", Rank: "Spl. DGP", Email: "igcrime-jk@nic.in", ADGOfficerName: "Sh. RR Swan", ADGRank: "DGP", ADGContact: "0191-25822926", ADGEmail: "adgpcidjk@jkpolice.gov.in" },
  { State: "JHARKHAND", OfficerName: "Anuranjan Kisphotta", Rank: "S.P. Cyber Crime, CID", Email: "cyberps@jhpolice.gov.in", ADGOfficerName: "S.P. Cyber Crime, CID", ADGRank: "", ADGContact: "0651-2220060", ADGEmail: "cyberps@jhpolice.gov.in" },
  { State: "KARNATAKA", OfficerName: "Sri Ravishankar K", Rank: "S.P, CT&R, CID", Email: "cybercrimenodal@ksp.gov.in", ADGOfficerName: "Sri Shantanu Sinha", ADGRank: "IPS, DIG, Cyber Crimes, Narcotic, CID", ADGContact: "080-22942475", ADGEmail: "spctrcid@ksp.gov.in" },
  { State: "KERALA", OfficerName: "HARI SANKAR", Rank: "IPS, Superintendent of Police", Email: "spcyberops.pol@kerala.gov.in", ADGOfficerName: "H Venkatesh", ADGRank: "IPS, ADGP", ADGContact: "0471-2300042", ADGEmail: "adgpcyberops.pol@kerala.gov.in" },
  { State: "LADAKH", OfficerName: "Farhan Jehanzeb Naqash", Rank: "SP IT PHQ Ladakh", Email: "itsecphq@police.ladakh.gov.in", ADGOfficerName: "Sh. Deepak Digra", ADGRank: "JKP SSP (AIG CIV PHQ UT Ladakh)", ADGContact: "9541902324", ADGEmail: "aigcivl@police.ladakh.gov.in" },
  { State: "LAKSHADWEEP", OfficerName: "Sh. Prakshay Kumar Singh", Rank: "DANIPS DSP (HQ)", Email: "cctns-lk@nic.in", ADGOfficerName: "Sh. Hareshwar V Swami", ADGRank: "IPS, SP (L&O)", ADGContact: "04896262258", ADGEmail: "lak-sop@nic.in" },
  { State: "MADHYA PRADESH", OfficerName: "Shri Mohammed Yusuf Qureshi", Rank: "IPS, DIG Cyber", Email: "mpcyberpolice@mppolice.gov.in", ADGOfficerName: "Shri Yogesh Deshmukh", ADGRank: "ADG, State Cyber Police", ADGContact: "0755-2770248", ADGEmail: "adgcybercell@mppolice.gov.in" },
  { State: "MAHARASHTRA", OfficerName: "Sh. Yashasvi Yadav", Rank: "Special IGP", Email: "ig.cbr-mah@gov.in", ADGOfficerName: "Sh. Sanjay Vilas Shintre", ADGRank: "SP", ADGContact: "022-22160080", ADGEmail: "sp.cbr-mah@gov.in" },
  { State: "MANIPUR", OfficerName: "Shri N. John", Rank: "Superintendent of Police", Email: "spcybercrime.mn@manipur.gov.in", ADGOfficerName: "Sh. Ningshem Worngam", ADGRank: "DIGP (Int)", ADGContact: "0385-2444888", ADGEmail: "grievance.ncrp@gmail.com" },
  { State: "MEGHALAYA", OfficerName: "Miss. Neena Rabha", Rank: "MPS DSP, ACB/CCW", Email: "ccw-meg@gov.in", ADGOfficerName: "Pankaj Kumar Rasgania", ADGRank: "IPS, SP (Cyber), PHQ", ADGContact: "9402519391", ADGEmail: "ccw-meg@gov.in" },
  { State: "MIZORAM", OfficerName: "LALHULIANA FANAI", Rank: "DIG (CID)", Email: "cidcrime-mz@nic.in", ADGOfficerName: "Sh Devesh Chandra Srivastava", ADGRank: "IPS, DGP", ADGContact: "0389-2334682", ADGEmail: "polmizo@rediffmail.com" },
  { State: "NAGALAND", OfficerName: "Vikram M Khalate", Rank: "IPS, IGP(CID)", Email: "igpcrime-ngl@nic.in", ADGOfficerName: "Sh. Sandeep M. Tamgadge", ADGRank: "IPS, ADGP (L&O)", ADGContact: "6009308003", ADGEmail: "adgplo.ngl@gov.in" },
  { State: "ODISHA", OfficerName: "Shri. Shefeen Ahamed K", Rank: "IPS, IGP, CID CB", Email: "igp2cidcb@odishapolice.gov.in", ADGOfficerName: "Sh. Arun Bothra", ADGRank: "IPS, ADGP", ADGContact: "0674-2913100", ADGEmail: "adgcidcb.orpol@nic.in" },
  { State: "PUDUCHERRY", OfficerName: "Sh. Narra Chaitanya", Rank: "IPS, SSP(Traffic)", Email: "ssptraffic@py.gov.in", ADGOfficerName: "Sh. Dr. VJ Chandran", ADGRank: "IGP", ADGContact: "0413-2231313", ADGEmail: "igp@py.gov.in" },
  { State: "PUNJAB", OfficerName: "Jashandeep Singh Gill", Rank: "Superintendent of Police", Email: "aigcc@punjabpolice.gov.in", ADGOfficerName: "Sh. P. K. Sinha", ADGRank: "IPS, ADGP, Cyber Crime", ADGContact: "0172-2226258", ADGEmail: "igp.cyber.c.police@punjabpolice.gov.in" },
  { State: "RAJASTHAN", OfficerName: "Shri Shantanu Kumar Singh", Rank: "Superintendent of Police", Email: "sp.cybercrime@rajpolice.gov.in", ADGOfficerName: "Shri Sharat Kaviraj", ADGRank: "Inspector General of Police", ADGContact: "0141-2821741", ADGEmail: "sp.cybercrime@rajpolice.gov.in" },
  { State: "SIKKIM", OfficerName: "Sh. Kunzang Dorjee Shangdarpa", Rank: "DIGP", Email: "spcid@sikkimpolice.nic.in", ADGOfficerName: "Sh. Abhishek Dahal", ADGRank: "Police Inspector/CI", ADGContact: "8695622134", ADGEmail: "cybercrime666sk@gmail.com" },
  { State: "TAMIL NADU", OfficerName: "Tmt. M. Kingshlin", Rank: "Superintendent", Email: "sp2cwc@gmail.com", ADGOfficerName: "Sh. D. Ashok Kumar", ADGRank: "SP (for Other Cyber Crimes)", ADGContact: "044-29580300", ADGEmail: "sp1-ccdtnpolice@gov.in" },
  { State: "TELANGANA", OfficerName: "Shri Devender Singh", Rank: "SP, Cyber Crimes, TSCSB", Email: "spoperations-csbts@tspolice.gov.in", ADGOfficerName: "Smt. Shikha Goel", ADGRank: "IPS, Director, TSCSB", ADGContact: "040-29320049", ADGEmail: "directorts@tspolice.gov.in" },
  { State: "TRIPURA", OfficerName: "MIHIR LAL DAS", Rank: "TPS, Superintendent", Email: "spcybercrime@tripurapolice.nic.in", ADGOfficerName: "Smt. Sudeshna Bhattacharyya", ADGRank: "TPS, SP (SCRB)", ADGContact: "0381-2376979", ADGEmail: "spscrb@tripurapolice.nic.in" },
  { State: "UTTARAKHAND", OfficerName: "P RENUKA DEVI", Rank: "IPS, DIG", Email: "spstf-uk@nic.in", ADGOfficerName: "Sh. Ayush Agarwal", ADGRank: "SSP/STF", ADGContact: "0135-2655900", ADGEmail: "spstf-uk@nic.in" },
  { State: "UTTAR PRADESH", OfficerName: "Rajesh Kumar Yadav", Rank: "SP Cyber", Email: "sp-cyber.lu@up.gov.in", ADGOfficerName: "Binod Kumar Singh", ADGRank: "ADG", ADGContact: "0522-2390538", ADGEmail: "adgcybercrime.lu@up.gov.in" },
  { State: "WEST BENGAL", OfficerName: "Alok Rajoria", Rank: "IPS, DIG-I, Cyber Crime Wing", Email: "ccwwbncrp@policewb.gov.in", ADGOfficerName: "Shri Sanjay Singh", ADGRank: "IPS, DG & IGP, Cyber Crime Wing", ADGContact: "33-23248072", ADGEmail: "ccwwbncrp@policewb.gov.in" }
];
