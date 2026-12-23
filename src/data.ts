export const arrangements=[
 {name:'Rosewater',asset:'rosewater',description:'Blush peonies, white orchids and deep red calla lilies',paper:'#fbdcde',ink:'#570617'},
 {name:'Kesar',asset:'marigold',description:'Orange callas, dahlias and saffron marigolds',paper:'#fce1bd',ink:'#792410'},
 {name:'Moonlight',asset:'moon',description:'White callas, jasmine and hydrangeas with trailing green amaranthus',paper:'#e3e9d9',ink:'#203a2b'}
]
export const events=['Weddings','Engagements','Haldi & Mehendi','Receptions','Seemantham']
export const looks=[
 ['Garden mandapam',0,'Clouds of blush roses and long strings of jasmine frame the ceremony beneath a tree.'],
 ['Jasmine for the bride',0,'A close circle of jasmine buds and delicate pink blossoms, arranged around a low bridal bun.'],
 ['Courtyard supper',3,'Coral anthuriums, orchids and trailing amaranthus bring colour to a candlelit table.'],
 ['Marigold morning',2,'Strands of marigolds catch the light above a brass urli filled with petals.'],
 ['A ring of roses',1,'Pink rosebuds and jasmine surround the ring tray, leaving room for the exchange.'],
 ['Lotus swing',4,'Pink lotuses, mango leaves and white garlands dress a carved wooden swing for the family ceremony.'],
 ['After dusk',3,'A ceiling of white flowers above tables laid with red roses and candlelight.'],
 ['Hand-strung garlands',0,'Red roses punctuate strands of fragrant jasmine for the garland exchange.']
].map(([name,event,text],id)=>({id,name:String(name),event:events[Number(event)],text:String(text),image:'/media/event'+id+'.webp'}))
export const address='8-6, Friends Colony, Gori Nagar, Lal Bahadur Nagar Colony, Old Bowenpally, Secunderabad, Telangana 500009'
export const mapURL='https://www.google.com/maps/place/MANIKANTA+FLOWER+DECORATION/@17.4784948,78.4846734,17z/data=!3m1!4b1!4m6!3m5!1s0x3bcb9b597ee3f593:0x2845f4de6a8ec1b6!8m2!3d17.4784948!4d78.4846734!16s%2Fg%2F11vf0v4hzv'
export const phone='+91 81211 14052'
export const whatsapp=(s:string)=>'https://wa.me/918121114052?text='+encodeURIComponent(s)
export const hues=['#fff3d9','#ffb6c2','#ee6679','#ad123e','#f48438','#eab1fa']
export const tones=['Ivory','Blush','Coral','Garnet','Saffron','Lilac']
export const varieties=['Peony','Dahlia','Cosmos','Studio mix']
export type Mix={species:number,colour:number,bloom:number,count:number}
export const initialMix={species:3,colour:1,bloom:86,count:3}
export const describe=(m:Mix)=>tones[m.colour]+' '+varieties[m.species]+' · '+m.count+(m.count===1?' stem':' stems')+' · '+m.bloom+'% open'
export const budgets=['Under ₹25,000','₹25,000 – ₹50,000','₹50,000 – ₹1 lakh','₹1 lakh – ₹3 lakh','Above ₹3 lakh']
export const answers=[
 ['How do I check availability?', 'Choose Plan an event and enter your occasion and date. Review the enquiry in WhatsApp and send it to the florist. The team will confirm the date directly.'],
 ['Can you match a saree or an outfit?', 'Share a photo on WhatsApp or bring a swatch to Old Bowenpally. We’ll suggest flowers for your garlands, stage and mandapam in colours that work together.'],
 ['How do you price the flowers?', 'The varieties, season, size of the installation and time available for setup all affect the quote. Include your budget and venue in your enquiry.'],
 ['Can I bring my own ideas?', 'Yes. Tap a heart in the collection to save a look or create a palette in Flower Lab. Attach any other reference photos in WhatsApp.']
]
