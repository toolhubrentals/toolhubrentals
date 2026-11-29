/* ToolHub Rentals: business details and tool list.
   Both index.html and agreement.html read this file.
   Edit prices, tools and contact details here, then upload the folder again. */

/* ===== EDIT YOUR BUSINESS DETAILS HERE ===== */
var BIZ = {
  name: "ToolHub Rentals",
  phone: "647-945-4101",
  email: "info@toolhubrentals.ca",
  formEmail: "toolhubrentals@gmail.com",   // booking requests and signed agreements are emailed here (via FormSubmit)
  // Availability: paste the link to your Google Sheet here. In the sheet, click Share and set
  // General access to "Anyone with the link" (Viewer). Leave it empty ("") to turn the check off.
  availabilitySheet: "",
  area: "Serving Southwestern Ontario and the GTA",
  hours: "Mon to Sat, 7 am to 6 pm",
  terms: ["Valid ID required", "Deposit required, amount varies by tool"]
};
/* ===== EDIT YOUR TOOLS HERE =====
   cat: concrete | electrical | power | plumbing (empty categories are hidden)
   brand / model: optional, shown under the name
   day / week / biweek / month: price in dollars (month = one calendar month)
   deposit: optional deposit in dollars for that tool, e.g. deposit:200
   img: optional photo file name, e.g. "jackhammer.jpg" (upload it next to index.html)
   slug: the tool's own page, rentals/<slug>.html. Leave it out for a new tool until its page is made;
         the tool still shows on the home page and in the Tools menu.
   includes: optional, what comes with the rental, e.g. includes:"2 batteries, charger and case" */
var TOOLS = [
  {name:"Rotary hammer", slug:"hilti-rotary-hammer", brand:"Hilti", model:"TE 30-C-AVR", cat:"concrete", day:45, week:135, biweek:225, month:380, desc:"Heavy-duty SDS-Plus rotary hammer for drilling anchor holes in concrete and light chiselling.", specs:["Hammer drill, drill-only and chisel modes","Active Vibration Reduction for less fatigue","Best for 13/32 to 25/32 in holes in concrete"]},
  {name:"Rotary hammer, 1 in", slug:"bosch-bulldog-rotary-hammer", brand:"Bosch", model:"11255VSR Bulldog Xtreme", cat:"concrete", day:35, week:105, biweek:175, month:295, desc:"Compact corded rotary hammer for drilling concrete, brick and block, and for light chipping.", specs:["SDS-Plus bits up to 1 in","Hammer drilling and chiselling"]},
  {name:"Reciprocating saw (Sawzall)", slug:"reciprocating-saw-sawzall", brand:"Milwaukee", model:"6509-31", cat:"concrete", day:25, week:75, biweek:125, month:210, desc:"Demolition saw that cuts through wood, nails, metal pipe and drywall.", specs:["12 amp motor, 0 to 3,000 strokes per minute","Tool-free QUIK-LOK blade changes"]},
  {name:"Hammer drill, 1/2 in", slug:"hammer-drill", brand:"DeWalt", model:"DW515", cat:"power", day:20, week:60, biweek:100, month:170, desc:"Corded hammer drill for holes in brick, block and light concrete, plus everyday drilling.", specs:["1/2 in chuck","Hammer and drill-only modes, reversible"]},
  {name:"Cordless circular saw, 7-1/4 in", slug:"cordless-circular-saw", brand:"DeWalt", model:"DCS573", cat:"power", day:30, week:90, biweek:150, month:250, desc:"Brushless 20V MAX circular saw for cutting framing lumber and sheet goods with no cord.", specs:["7-1/4 in blade","Brushless motor, 20V MAX battery"]},
  {name:"Circular saw, 7-1/4 in", slug:"circular-saw", brand:"Black & Decker", model:"CS1030L-CA", cat:"power", day:20, week:60, biweek:100, month:170, desc:"Corded circular saw for straight cuts in lumber, plywood and decking.", specs:["7-1/4 in blade","Laser guide for straighter cuts"]},
  {name:"Jigsaw", slug:"jigsaw", brand:"Bosch", model:"JS470E", cat:"power", day:20, week:60, biweek:100, month:170, desc:"Top-handle jigsaw for curves, notches and cut-outs in wood, laminate and thin metal.", specs:["Variable speed with orbital action","Tool-free blade changes"]},
  {name:"Angle grinder, 5 in", slug:"angle-grinder", brand:"Makita", model:"9005B", cat:"power", day:20, week:60, biweek:100, month:170, desc:"Corded angle grinder for cutting and grinding metal, tile and masonry with the right disc.", specs:["Takes 5 in grinding and cut-off discs","Corded, runs on a standard outlet"]},
  {name:"Cordless impact wrench, 1/2 in", slug:"cordless-impact-wrench", brand:"DeWalt", model:"DCF880", cat:"power", day:25, week:75, biweek:125, month:210, desc:"Removes and tightens lug nuts and large bolts fast, with no air compressor needed.", specs:["1/2 in square drive","20V MAX battery"]},
  {name:"Cordless grease gun", slug:"cordless-grease-gun", brand:"DeWalt", model:"DCGG571", cat:"power", day:25, week:75, biweek:125, month:210, desc:"Battery grease gun for greasing trucks, trailers, tractors and equipment.", specs:["Up to 10,000 PSI for clogged fittings","42 in flexible hose, variable speed trigger"]}
];
/* ===== END OF EDITABLE SECTION ===== */
