export const tamilnaduDistricts: Record<string, string[]> = {
  "Ariyalur": ["Ariyalur", "Jayankondam", "Sendurai", "Udayarpalayam", "Andimadam"],
  "Chengalpattu": ["Chengalpattu", "Tambaram", "Pallavaram", "Chrompet", "Guduvancheri", "Mahabalipuram", "Kelambakkam", "Vandalur"],
  "Chennai": ["Chennai", "Mylapore", "T. Nagar", "Anna Nagar", "Adyar", "Velachery", "Guindy", "Egmore", "Nungambakkam", "Perambur", "Ambattur", "Avadi", "Madhavaram", "Tondiarpet", "Royapuram"],
  "Coimbatore": ["Coimbatore", "Pollachi", "Mettupalayam", "Annur", "Sulur", "Valparai", "Kinathukadavu", "Madukkarai"],
  "Cuddalore": ["Cuddalore", "Chidambaram", "Panruti", "Virudhachalam", "Kattumannarkoil", "Kurinjipadi", "Bhuvanagiri"],
  "Dharmapuri": ["Dharmapuri", "Palacode", "Pennagaram", "Harur", "Nallampalli", "Kadathur"],
  "Dindigul": ["Dindigul", "Palani", "Oddanchatram", "Natham", "Kodaikanal", "Vedasandur", "Nilakottai"],
  "Erode": ["Erode", "Bhavani", "Gobichettipalayam", "Sathyamangalam", "Perundurai", "Anthiyur", "Nambiyur"],
  "Kallakurichi": ["Kallakurichi", "Ulundurpet", "Chinnasalem", "Sankarapuram", "Tirukoilur"],
  "Kancheepuram": ["Kancheepuram", "Sriperumbudur", "Oragadam", "Walajabad", "Uthiramerur"],
  "Kanyakumari": ["Nagercoil", "Marthandam", "Colachel", "Kuzhithurai", "Padmanabhapuram", "Thuckalay", "Eraniel"],
  "Karur": ["Karur", "Kulithalai", "Aravakurichi", "Krishnarayapuram", "Pugalur"],
  "Krishnagiri": ["Krishnagiri", "Hosur", "Denkanikottai", "Pochampalli", "Bargur", "Uthangarai", "Shoolagiri"],
  "Madurai": ["Madurai", "Melur", "Vadipatti", "Usilampatti", "Tirumangalam", "Peraiyur", "Thiruparankundram"],
  "Mayiladuthurai": ["Mayiladuthurai", "Sirkazhi", "Tranquebar", "Kuthalam", "Kollidam"],
  "Nagapattinam": ["Nagapattinam", "Velankanni", "Kilvelur", "Thirukkuvalai", "Tharangambadi"],
  "Namakkal": ["Namakkal", "Rasipuram", "Tiruchengode", "Paramathi-Velur", "Kolli Hills", "Mohanur"],
  "Nilgiris": ["Ooty", "Coonoor", "Kotagiri", "Gudalur", "Pandalur", "Wellington"],
  "Perambalur": ["Perambalur", "Kunnam", "Veppanthattai", "Alathur"],
  "Pudukkottai": ["Pudukkottai", "Aranthangi", "Karambakudi", "Alangudi", "Ponnamaravathi", "Tirumayam"],
  "Ramanathapuram": ["Ramanathapuram", "Rameswaram", "Paramakudi", "Kamuthi", "Mandapam", "Kadaladi"],
  "Ranipet": ["Ranipet", "Arakkonam", "Walajapet", "Arcot", "Sholinghur", "Nemili"],
  "Salem": ["Salem", "Mettur", "Attur", "Omalur", "Edappadi", "Yercaud", "Gangavalli"],
  "Sivagangai": ["Sivagangai", "Karaikudi", "Devakottai", "Ilayangudi", "Manamadurai", "Tirupathur"],
  "Tenkasi": ["Tenkasi", "Shencottai", "Kadayanallur", "Sankarankovil", "Alangulam", "Veerakeralampudur"],
  "Thanjavur": ["Thanjavur", "Kumbakonam", "Pattukkottai", "Orathanadu", "Thiruvaiyaru", "Thiruvidaimaruthur"],
  "Theni": ["Theni", "Periyakulam", "Andipatti", "Uthamapalayam", "Bodinayakanur", "Cumbum"],
  "Thiruvallur": ["Thiruvallur", "Ponneri", "Tiruttani", "Poonamallee", "Gummidipoondi", "Ennore", "Red Hills"],
  "Thiruvarur": ["Thiruvarur", "Mannargudi", "Nannilam", "Needamangalam", "Kodavasal", "Valangaiman"],
  "Thoothukudi": ["Thoothukudi", "Kovilpatti", "Tiruchendur", "Eral", "Srivaikuntam", "Kayathar", "Vilathikulam"],
  "Tiruchirapalli": ["Tiruchirapalli", "Srirangam", "Lalgudi", "Manapparai", "Musiri", "Thottiyam", "Thuraiyur"],
  "Tirunelveli": ["Tirunelveli", "Palayamkottai", "Ambasamudram", "Cheranmahadevi", "Kalakkad", "Nanguneri"],
  "Tirupattur": ["Tirupattur", "Vaniyambadi", "Ambur", "Natrampalli", "Jolarpet"],
  "Tiruppur": ["Tiruppur", "Avinashi", "Dharapuram", "Kangeyam", "Palladam", "Udumalaipettai", "Vellakoil"],
  "Tiruvanamalai": ["Tiruvanamalai", "Arani", "Polur", "Cheyyar", "Chengam", "Vandavasi", "Chetpet"],
  "Vellore": ["Vellore", "Katpadi", "Gudiyatham", "Pernambut", "Anaicut", "Kaniyambadi"],
  "Villupuram": ["Villupuram", "Tindivanam", "Gingee", "Vikravandi", "Koliyanur", "Thiruvennainallur"],
  "Virudhunagar": ["Virudhunagar", "Sivakasi", "Sattur", "Rajapalayam", "Srivilliputhur", "Aruppukottai", "Tiruchuli"]
};

export const districtsList = Object.keys(tamilnaduDistricts).sort();

export function getCitiesForDistrict(district: string): string[] {
  return tamilnaduDistricts[district] || [];
}
