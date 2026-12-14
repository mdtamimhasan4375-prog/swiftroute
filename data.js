/* SwiftRoute shared data: cities, services, rates, seeded shipments */
const CITIES=[
{name:"Dhaka",division:"Dhaka",lat:23.81,lon:90.41,hub:"Dhaka Central Hub, Tejgaon",eta:"Same day – next day"},
{name:"Narayanganj",division:"Dhaka",lat:23.62,lon:90.50,hub:"Narayanganj Hub",eta:"Same day – next day"},
{name:"Gazipur",division:"Dhaka",lat:23.99,lon:90.42,hub:"Gazipur Hub",eta:"Same day – next day"},
{name:"Tangail",division:"Dhaka",lat:24.25,lon:89.92,hub:"Tangail Hub",eta:"1–2 days"},
{name:"Mymensingh",division:"Mymensingh",lat:24.75,lon:90.41,hub:"Mymensingh Hub",eta:"1–2 days"},
{name:"Chattogram",division:"Chattogram",lat:22.36,lon:91.78,hub:"Chattogram Port Hub",eta:"1–2 days"},
{name:"Cumilla",division:"Chattogram",lat:23.46,lon:91.18,hub:"Cumilla Hub",eta:"1–2 days"},
{name:"Cox's Bazar",division:"Chattogram",lat:21.43,lon:92.01,hub:"Cox's Bazar Hub",eta:"2–3 days"},
{name:"Khulna",division:"Khulna",lat:22.82,lon:89.55,hub:"Khulna Hub",eta:"1–2 days"},
{name:"Jashore",division:"Khulna",lat:23.17,lon:89.21,hub:"Jashore Hub",eta:"1–2 days"},
{name:"Rajshahi",division:"Rajshahi",lat:24.37,lon:88.60,hub:"Rajshahi Hub",eta:"1–2 days"},
{name:"Bogura",division:"Rajshahi",lat:24.85,lon:89.37,hub:"Bogura Hub",eta:"1–2 days"},
{name:"Rangpur",division:"Rangpur",lat:25.74,lon:89.28,hub:"Rangpur Hub",eta:"2–3 days"},
{name:"Dinajpur",division:"Rangpur",lat:25.63,lon:88.65,hub:"Dinajpur Hub",eta:"2–3 days"},
{name:"Sylhet",division:"Sylhet",lat:24.90,lon:91.87,hub:"Sylhet Hub",eta:"1–2 days"},
{name:"Barishal",division:"Barishal",lat:22.70,lon:90.36,hub:"Barishal Hub",eta:"1–2 days"}
];
const SERVICES=[
{id:"parcel",icon:"📦",name:"Parcel Delivery",img:"images/4393426.jpg",alt:"SwiftRoute courier handing parcels to a customer",price:"from ৳60",desc:"Door-to-door parcel delivery across all 64 districts, with live tracking at every hub scan and photo proof on delivery.",points:["Up to 30 kg per parcel","Pickup from your door","Photo proof of delivery"]},
{id:"document",icon:"✉️",name:"Document Express",img:"images/4246108.jpg",alt:"Carefully packed document parcel marked fragile",price:"from ৳80",desc:"Contracts, certificates and urgent papers in tamper-evident envelopes, signed for by name at the destination.",points:["Same-day inside Dhaka","Tamper-evident envelope","Named signature on delivery"]},
{id:"freight",icon:"🚛",name:"Freight & Bulk",img:"images/2199293.jpg",alt:"SwiftRoute freight trucks on the highway",price:"from ৳450",desc:"Palletised and bulk freight between our regional hubs for factories, wholesalers and distributors.",points:["Pallets up to 1,000 kg","Scheduled line-haul departures","Forklift handling at hubs"]},
{id:"cod",icon:"💵",name:"Cash on Delivery",img:"images/4246120.jpg",alt:"Seller sealing a cash-on-delivery parcel",price:"1% collection fee",desc:"We collect cash or mobile payment at the customer's door and settle to your bank or bKash account the next working day.",points:["Next-day settlement","bKash, Nagad or bank payout","Order-wise collection report"]},
{id:"warehousing",icon:"🏭",name:"Warehousing & Fulfilment",img:"images/4487360.jpg",alt:"Warehouse team moving parcels between racking",price:"from ৳1,900/month",desc:"Store your stock in our Dhaka and Chattogram fulfilment centres; we pick, pack and ship your orders the same day.",points:["Pick, pack and label included","Live stock dashboard","Same-day order dispatch"]},
{id:"international",icon:"🌍",name:"International Shipping",img:"images/1427107.jpg",alt:"Aerial view of a container port",price:"from ৳2,450",desc:"Export parcels and documents to 40+ countries through our Chattogram and Dhaka airport gateways, customs paperwork handled.",points:["40+ destination countries","Customs paperwork included","Door-to-door tracking"]}
];
const STAGES=["Booked","Picked up","At origin hub","In transit","At destination hub","Out for delivery","Delivered"];
const STATUS_CLASS={"Booked":"booked","Picked up":"picked","At origin hub":"hub","In transit":"transit","At destination hub":"hub","Out for delivery":"out","Delivered":"delivered","Cancelled":"cancelled"};
const SERVICE_LEVELS={
 standard:{name:"Standard",mult:1,eta:"2–3 working days",desc:"Best value for everyday parcels"},
 express:{name:"Express",mult:1.8,eta:"Next working day",desc:"Priority sorting and first line-haul out"},
 sameday:{name:"Same Day",mult:2.6,eta:"Delivered today by 9 PM",desc:"Book by 11 AM, delivered the same evening"}
};
const PACKAGE_TYPES=["Parcel / Box","Document Envelope","Electronics","Garments","Fragile Items","Food (non-perishable)","Books & Papers","Other"];
/* distance + pricing shared by ship / pricing / track */
function cityByName(n){return CITIES.find(c=>c.name===n)}
function distanceKm(a,b){const A=cityByName(a),B=cityByName(b);if(!A||!B)return 0;
 const R=6371,dLa=(B.lat-A.lat)*Math.PI/180,dLo=(B.lon-A.lon)*Math.PI/180;
 const h=Math.sin(dLa/2)**2+Math.cos(A.lat*Math.PI/180)*Math.cos(B.lat*Math.PI/180)*Math.sin(dLo/2)**2;
 return Math.round(2*R*Math.asin(Math.sqrt(h))*1.28)} /* road factor */
function baseRate(km){if(km<=35)return 60;if(km<=160)return 90;if(km<=320)return 120;return 150}
function quote(o){ /* {from,to,weight,volWeight,level,cod,insurance,declared} */
 const km=distanceKm(o.from,o.to);
 const chargeable=Math.max(0.5,Math.ceil(Math.max(+o.weight||0,+o.volWeight||0)*2)/2);
 const base=baseRate(km), extraKg=Math.max(0,Math.ceil(chargeable)-1), perKg=20;
 const freight=Math.round((base+extraKg*perKg)*(SERVICE_LEVELS[o.level]?SERVICE_LEVELS[o.level].mult:1));
 const codFee=o.cod>0?Math.max(10,Math.round(o.cod*0.01)):0;
 const insurance=o.insurance?Math.max(30,Math.round((+o.declared||+o.cod||0)*0.005)):0;
 return{km,chargeable,base,extraKg,perKg,freight,codFee,insurance,total:freight+codFee+insurance};
}
function etaText(from,to,level){const km=distanceKm(from,to);
 if(level==="sameday")return "Today by 9:00 PM";
 if(level==="express")return km<=35?"Today by 9:00 PM":"Tomorrow by 8:00 PM";
 if(km<=35)return "Tomorrow by 8:00 PM";
 if(km<=320)return "In 2 working days";
 return "In 3 working days";}
const SEEDED_SHIPMENTS=[
{id:"SR-884120",status:"In transit",stage:3,from:"Dhaka",to:"Chattogram",level:"express",type:"Electronics",weight:2.4,price:476,cod:12500,insurance:true,
 sender:{name:"Rahim Uddin",phone:"01712-•••481",address:"House 14, Road 5, Mirpur 10, Dhaka"},
 receiver:{name:"Sharmin Akter",phone:"01819-•••207",address:"Flat 7B, Khulshi Hill, Chattogram"},
 booked:"12 Dec 2026, 10:24 AM",eta:"15 Dec 2026 by 8:00 PM",hubs:["Dhaka","Cumilla","Chattogram"],
 events:[["Booked","Dhaka","12 Dec, 10:24 AM","Shipment booked and label created"],["Picked up","Mirpur, Dhaka","12 Dec, 1:05 PM","Courier collected the parcel from the sender"],["At origin hub","Dhaka Central Hub, Tejgaon","12 Dec, 4:40 PM","Sorted and sealed for line-haul"],["In transit","Cumilla Hub","13 Dec, 6:15 AM","Departed Cumilla on the Chattogram line-haul"]]},
{id:"SR-884121",status:"Delivered",stage:6,from:"Dhaka",to:"Sylhet",level:"standard",type:"Garments",weight:1.2,price:140,cod:0,insurance:false,
 sender:{name:"Nusrat Jahan",phone:"01914-•••662",address:"Shop 32, New Market, Dhaka"},
 receiver:{name:"Tanvir Ahmed",phone:"01755-•••930",address:"House 8, Zindabazar, Sylhet"},
 booked:"10 Dec 2026, 11:02 AM",eta:"Delivered 12 Dec 2026, 3:48 PM",hubs:["Dhaka","Mymensingh","Sylhet"],
 events:[["Booked","Dhaka","10 Dec, 11:02 AM","Shipment booked and label created"],["Picked up","New Market, Dhaka","10 Dec, 2:30 PM","Courier collected the parcel from the sender"],["At origin hub","Dhaka Central Hub, Tejgaon","10 Dec, 6:12 PM","Sorted and sealed for line-haul"],["In transit","Mymensingh Hub","11 Dec, 5:50 AM","Departed Mymensingh on the Sylhet line-haul"],["At destination hub","Sylhet Hub","11 Dec, 9:35 PM","Arrived and sorted for delivery"],["Out for delivery","Zindabazar, Sylhet","12 Dec, 9:10 AM","Courier is on the way with your parcel"],["Delivered","Zindabazar, Sylhet","12 Dec, 3:48 PM","Received and signed by Tanvir Ahmed"]]},
{id:"SR-884122",status:"Out for delivery",stage:5,from:"Gazipur",to:"Dhaka",level:"sameday",type:"Document Envelope",weight:0.3,price:156,cod:0,insurance:false,
 sender:{name:"Farhana Islam",phone:"01671-•••118",address:"Plot 9, Tongi Industrial Area, Gazipur"},
 receiver:{name:"Ariful Hoque",phone:"01720-•••554",address:"Level 6, Gulshan Avenue, Dhaka"},
 booked:"14 Dec 2026, 9:15 AM",eta:"14 Dec 2026 by 9:00 PM",hubs:["Gazipur","Dhaka"],
 events:[["Booked","Gazipur","14 Dec, 9:15 AM","Shipment booked and label created"],["Picked up","Tongi, Gazipur","14 Dec, 10:40 AM","Courier collected the envelope from the sender"],["At origin hub","Gazipur Hub","14 Dec, 12:05 PM","Sorted for same-day dispatch"],["In transit","Gazipur → Dhaka","14 Dec, 1:20 PM","On the same-day shuttle to Dhaka"],["At destination hub","Dhaka Central Hub, Tejgaon","14 Dec, 3:02 PM","Arrived and handed to the delivery team"],["Out for delivery","Gulshan, Dhaka","14 Dec, 4:45 PM","Courier is on the way with your envelope"]]},
{id:"SR-884123",status:"Picked up",stage:1,from:"Khulna",to:"Rajshahi",level:"standard",type:"Books & Papers",weight:4.8,price:219,cod:1850,insurance:false,
 sender:{name:"Mahmudul Hasan",phone:"01922-•••773",address:"22 KDA Avenue, Khulna"},
 receiver:{name:"Sabina Yasmin",phone:"01763-•••340",address:"House 3, Shaheb Bazar, Rajshahi"},
 booked:"14 Dec 2026, 8:50 AM",eta:"17 Dec 2026 by 8:00 PM",hubs:["Khulna","Jashore","Rajshahi"],
 events:[["Booked","Khulna","14 Dec, 8:50 AM","Shipment booked and label created"],["Picked up","KDA Avenue, Khulna","14 Dec, 12:18 PM","Courier collected the parcel from the sender"]]},
{id:"SR-884124",status:"At destination hub",stage:4,from:"Chattogram",to:"Cox's Bazar",level:"express",type:"Fragile Items",weight:3.1,price:342,cod:4200,insurance:true,
 sender:{name:"Debashish Barua",phone:"01815-•••096",address:"Agrabad C/A, Chattogram"},
 receiver:{name:"Hotel Sea Pearl, Front Desk",phone:"0341-•••512",address:"Kolatoli Road, Cox's Bazar"},
 booked:"13 Dec 2026, 9:37 AM",eta:"15 Dec 2026 by 8:00 PM",hubs:["Chattogram","Cox's Bazar"],
 events:[["Booked","Chattogram","13 Dec, 9:37 AM","Shipment booked and label created"],["Picked up","Agrabad, Chattogram","13 Dec, 12:44 PM","Courier collected the parcel from the sender"],["At origin hub","Chattogram Port Hub","13 Dec, 5:26 PM","Sorted and sealed for line-haul"],["In transit","Chattogram → Cox's Bazar","14 Dec, 6:30 AM","Departed on the coastal line-haul"],["At destination hub","Cox's Bazar Hub","14 Dec, 2:15 PM","Arrived and sorted for delivery"]]},
{id:"SR-884125",status:"Booked",stage:0,from:"Rangpur",to:"Dhaka",level:"standard",type:"Parcel / Box",weight:6.5,price:270,cod:0,insurance:true,
 sender:{name:"Shafiqul Islam",phone:"01738-•••821",address:"Station Road, Rangpur"},
 receiver:{name:"Rehana Parvin",phone:"01987-•••265",address:"House 41, Uttara Sector 11, Dhaka"},
 booked:"14 Dec 2026, 6:12 PM",eta:"17 Dec 2026 by 8:00 PM",hubs:["Rangpur","Bogura","Dhaka"],
 events:[["Booked","Rangpur","14 Dec, 6:12 PM","Shipment booked — pickup scheduled for tomorrow morning"]]}
];
const TESTIMONIALS=[
{name:"Priya Chowdhury",role:"Owner, Priya's Closet — Dhaka",stars:5,text:"We ship 60–80 orders a day with SwiftRoute. COD settlement lands the next morning without fail, and customers track their parcels themselves instead of calling us."},
{name:"Engr. Kamrul Hasan",role:"Operations Manager, Delta Components — Gazipur",stars:5,text:"Their freight line-haul to Chattogram has not missed a departure in eight months. Hub scans are honest — when it says in transit, it really is."},
{name:"Ayesha Siddiqua",role:"Bookseller — Rajshahi",stars:5,text:"Fragile book parcels used to arrive with bent corners. Since moving to SwiftRoute, not one damaged delivery in over 400 shipments."}
];
const FAQS=[
{q:"How do I track my parcel?",a:"Enter your tracking ID (for example SR-884120) on the Track page or in the search box on the home page. You will see every hub scan, the route, and the expected delivery time. The same ID works whether you booked online or at a SwiftRoute counter."},
{q:"How long does delivery take?",a:"Standard delivery takes 2–3 working days between major cities and next day inside the same city. Express arrives the next working day, and Same Day bookings made by 11 AM are delivered by 9 PM the same evening in Dhaka, Chattogram, Khulna, Rajshahi and Sylhet."},
{q:"What does Cash on Delivery cost?",a:"The collection fee is 1% of the amount collected, with a minimum of ৳10. We settle to your bank, bKash or Nagad account on the next working day after delivery, with an order-wise report in your dashboard."},
{q:"How is the delivery charge calculated?",a:"Charges depend on distance and chargeable weight. The first kilogram starts at ৳60 inside a city and ৳150 for the longest routes, with ৳20 for each extra kilogram. Bulky parcels are charged on volumetric weight (length × width × height ÷ 5,000) when that is higher. Use the calculator on the Pricing page for an exact quote."},
{q:"Can I change the delivery address after booking?",a:"Yes, while the parcel is still at the origin hub. Open the shipment in your dashboard or call 16247 with your tracking ID. Once it is out for delivery, the courier can still redirect within the same area."},
{q:"What items cannot be shipped?",a:"We cannot carry cash, jewellery, perishable food without cold-chain booking, flammable liquids, or anything prohibited by Bangladesh law. Electronics and fragile items travel safely with the insurance option switched on."},
{q:"How does parcel insurance work?",a:"Switch on insurance when booking and your parcel is covered up to its declared value for loss or damage, for 0.5% of the declared value (minimum ৳30). Claims are settled within seven working days of approval."},
{q:"Do you deliver outside Bangladesh?",a:"Yes — documents and parcels to more than 40 countries through our Dhaka airport and Chattogram gateways. International rates start at ৳2,450 and include customs paperwork. Book from the Ship page or talk to our team for bulk export rates."},
{q:"What if the receiver is not home?",a:"The courier calls the receiver, and we attempt delivery again the next working day at no extra charge. After two failed attempts the parcel waits at the nearest hub for seven days for collection with the tracking ID."},
{q:"How do I open a business account?",a:"Create an account on this site and start shipping right away. Businesses sending more than 100 parcels a month get a dedicated account manager, monthly invoicing and volume rates — write to business@swiftroute.com.bd and we will set it up within one working day."}
];
