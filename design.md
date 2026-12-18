# TV & Mobile Wireframe Design

คู่มือสำหรับนำโครงสร้างและ interaction ของ PLAY prototype ไปใช้ซ้ำ ครอบคลุม Home, Sports Main, League Detail, Team Detail และ Match Detail รวมถึง Player Preview และ Claim OTP บนทั้งสองอุปกรณ์

ตัวเลขในเอกสารเป็นขนาดที่ใช้ใน prototype หน่วยเป็น px บนเฟรมออกแบบ ก่อนย่อเพื่อแสดงบน presentation board ขนาดการ์ดในตารางหมายถึงพื้นที่รูป ส่วนชื่อและ metadata อยู่ด้านล่างและเพิ่มความสูงตามข้อความ

## Layout และ spacing

| รายการ | TV | Mobile |
| --- | --- | --- |
| เฟรม | 1920 × 1080 | 375 × 812, Player 812 × 375 |
| พื้นและข้อความ | พื้น `#101010` ข้อความ `#f0f0f0` | พื้น `#101010` ข้อความ `#fff` |
| Navigation | Side menu กว้าง 152 บน Home และ Sports Main | Header ติดด้านบนของ feed สูง 124 บน Home และ Sports Main, bottom nav สูง 78 แบ่ง 4 ช่อง |
| ระยะจากขอบถึงเนื้อหา | 80 จากขอบขวาของ side menu บน Home และ Sports Main, 110 จากขอบจอบน League/Team Detail, 80 บน Match Detail | 16 ซ้ายและขวาสำหรับ header, hero copy และ rail |
| ช่องว่างระหว่างการ์ดใน rail | 24 | 8 |
| ระยะระหว่าง rail | Sports Main และ League/Team Detail ใช้ gap 60, Home ใช้ gap 24 | แต่ละ rail ใช้ margin บน 12 และล่าง 24 |
| ช่องว่างจากหัว rail ถึง track | Margin ใต้หัว rail 12 | Margin ใต้หัว rail 8 |
| Hero | Sports และ Home offer สูง 580 โดยมี viewport ของ rail ด้านล่างสูง 500, Home hero ปกติสูง 640 | Home และ Sports สูง 550, พื้นหลัง Home และ Sports ไล่เข้มใต้ header และช่วงท้าย Hero, League/Team intro สูงอย่างน้อย 204, Match ใช้พื้นที่ภาพด้านบนสูง 200 |
| Detail header | League/Team สูง 110, ปุ่ม Back วงกลม 70 × 70 | Header ติดด้านบนของ feed สูงอย่างน้อย 92, มี Back 44 × 44 และไอคอน 18 |

**Rail** คือหัวข้อหนึ่งรายการกับแถวการ์ดที่เลื่อนแนวนอนได้ อยู่ในหน้าที่เลื่อนแนวตั้ง การ์ดถัดไปโผล่ที่ขอบเพื่อบอกว่ายังเลื่อนได้ กันพื้นที่รอบการ์ด TV ให้กรอบ focus แสดงได้ครบโดยไม่เลื่อนตำแหน่งการ์ด และให้ text กับรูปอยู่ในกรอบเดียวกัน

**Hero** ใช้ภาพ placeholder หรือภาพประกอบสีเทาเป็นหลัก พร้อม overlay ให้ตัวอักษรอ่านง่าย Sales banner ใช้ artwork ของแคมเปญได้ ส่วน Home offer ใช้ placeholder และ CTA เดียว `Redeem` ขณะที่ Sales banner ใช้ `Subscribe` กับ `Explore` จุด pagination แสดงว่ากำลังดูสไลด์ไหน

## Typography

| บทบาท | TV | Mobile |
| --- | --- | --- |
| Font หลัก | Noto Sans Thai → Inter → Arial → sans-serif | system-ui → sans-serif |
| Body | 22 / line-height 1.35 เป็นฐานของ Sports | 14 / line-height 1.35 |
| ชื่อใน Hero | Sports และ League/Team intro 56 / 700, line-height 1.1 | Home/Sports 32, League/Team 28, Match 26 |
| ชื่อใน Detail header | League/Team 32 / 600 | 16 |
| หัว rail | 24 / 500, line-height 36 รวม Hot Deals | 16, line-height 1.35 |
| การ์ดแมตช์ | ชื่อ 21 / 600, metadata 20 | ชื่อ 12, วันที่และป้ายเวลา 11 |
| Preview ของแมตช์จาก focus | ชื่อ 56, ช่อง 36, ป้าย 24, วันเวลา 28, ชื่อ UCL ด้านบน 22 / 600 เมื่ออยู่ในบริบท UCL | แสดงข้อมูลบนการ์ดและหน้า Match Detail |
| Label ปุ่ม | Sales และ Explore Detail 28 / 700 | Hero 16 / 700, bottom nav 12 |

ใช้ชื่อแมตช์ ชื่อลีก และชื่อทีมจริงจากรายการ mock ได้ เวลาที่ไม่มีข้อมูลใช้ placeholder ที่สื่อชนิดข้อมูล เช่น ชื่อช่อง วันที่ และคำอธิบายสั้น ๆ เวลาที่นับถอยหลังใช้ตัวเลขความกว้างคงที่เพื่อให้ป้ายไม่ขยับทุกวินาที

## การ์ดและป้าย

| ประเภท | TV | Mobile | ใช้กับ |
| --- | --- | --- | --- |
| Match | 356 × 200, radius 8 | 200 × 114, radius 8 | LIVE, Upcoming, Reminder |
| Landscape | 356 × 200 | 200 × 114 | Rerun, รายการแนวนอน |
| Poster | 208 × 312, 2:3 | 128 × 192, 2:3 | Highlight, ซีรีส์, คอนเทนต์แนะนำ |
| League & Tournament | 155 × 155, radius 7 | 93 × 93, radius 8 | โลโก้ลีกและทางเข้า League Detail |
| Team | 155 × 155, สี่เหลี่ยมมุมมน | 108 × 108, สี่เหลี่ยมมุมมน | โลโก้ทีมและทางเข้า Team Detail |
| Channel | 180 × 180, โลโก้ 96 อยู่กึ่งกลาง | 108 × 108, วงกลม | รายการทีวีล่าสุดและช่องทีวี |
| Sport category | กว้างอย่างน้อย 180 × สูง 130, radius 8, ไอคอน 48 | 116 × 48, radius 8 | กรอง rail ตามประเภทกีฬา |
| Home menu และ OTT | เมนู 397 × 100, OTT 248 × 145 | ใช้แถบเมนูใน header | ทางลัดเข้าหมวดและแอป |
| Hot Deals | 356 × 200, radius 12 | 220 × 124 | ข้อเสนอและแพ็กเกจ |
| Match Schedule | 416 × 234, radius 20, label 20 | 200 × 114 แบบ landscape เมื่อเปิด toggle | ทางเข้าตารางระดับกีฬา ปิดไว้ตอนเริ่ม |
| Home feature banner | 1608 × 400 | — | แบนเนอร์ใน feed แยกจาก Hero |
| Home tall poster | 224 × 336 | — | rail Grab The Mic |

- **Match** วางสัญลักษณ์ Premium ไว้ซ้ายบน และโลโก้ช่องขวาบน บน TV ใช้พื้นที่ 38 × 38 และ 40 × 40 ตามลำดับ บน Mobile ใช้ 22 × 22 ทั้งคู่ ป้าย LIVE หรือเวลาอยู่ด้านล่างของภาพ ชื่อและวันที่อยู่ใต้ภาพ
- **LIVE / Upcoming** ใช้ป้าย LIVE สีแดงพร้อมข้อความหรือไอคอนถ่ายทอดสด ส่วน Upcoming ใช้ countdown เมื่อใกล้เริ่มและใช้วันเวลาสำหรับแมตช์ที่ยังไม่ใกล้เริ่ม สีแดงสงวนไว้สำหรับสถานะ LIVE ในตัวการ์ด
- **Highlight / Rerun** ใช้ชื่อแมตช์เดียวกับต้นทาง ระบุชนิดวิดีโอแยกกัน ใช้ poster สำหรับ Highlight กับ landscape สำหรับ Rerun การ์ด Highlight บนทั้งสองอุปกรณ์ใช้ภาพอย่างเดียวใน rail และเก็บชื่อไว้ให้โปรแกรมอ่านหน้าจอและข้อมูลตอนโฟกัสบน TV บน Mobile การ์ด Highlight และ Rerun เปิด Match Detail ที่แสดงประเภทวิดีโอ ปุ่ม Get Access และ Add to My List
- **Channel** วางโลโก้หรือ placeholder กึ่งกลาง ชื่อที่ยาวตัดบรรทัดได้ในความกว้างของการ์ด กรอบ focus ครอบทั้งรูปและชื่อ
- **League / Team** ใช้โลโก้หรือ placeholder โดยไม่มีชื่อบนการ์ด ชื่อแสดงใน Dynamic Preview บน TV และในหัวหน้า Detail บน Mobile
- **Hot Deals** วางราคาและชื่อแพ็กเกจใต้รูป การ์ดฟรีนำหน้าและมีป้าย `Offer for you` ส่วน `See All` อยู่ท้าย rail บน TV และ Mobile ทั้ง Home และ Sports
- **Match Schedule** ใช้ 16:9 ทั้งสถานะปกติและ focus แสดงชื่อกีฬา เช่น `Match Schedule · Football` และเปิดหน้า placeholder ชื่อ Match Schedule บน TV และ Mobile

## ปุ่มและสถานะ

| องค์ประกอบ | TV | Mobile |
| --- | --- | --- |
| Hero CTA | ปุ่ม Home ปกติสูง 48, radius 8, gap 12 ส่วน Sales/Offer ใช้ขั้นต่ำ 260 × 88, radius 14, gap 16 | สูงอย่างน้อย 48, radius 10, gap ระหว่างปุ่ม 16 |
| Explore ลีกหรือทีม | สูงอย่างน้อย 80, radius 12 บนหน้า Detail | ใช้หัวเรื่องกับคำอธิบายก่อน rail |
| Match CTA | กว้างอย่างน้อย 268, padding 20 × 26, label 28 / 600 | สูงอย่างน้อย 44, radius 8, gap 10 |
| Focus | วงขาว 3, offset 4 บน Sports และการ์ดที่ใช้รูปแบบเดียวกัน | วงขาว 2 ด้านในเมื่อใช้คีย์บอร์ด, เมนูบนใช้ขีดใต้ 2 |
| Selected | Sport category ใช้พื้นสีอ่อนและข้อความเข้ม, จุด pagination ที่เลือกยาวขึ้น | Sport category ใช้พื้นสีอ่อน, เมนูบนขีดใต้, bottom nav เติมพื้นเฉพาะกล่องไอคอน 56 × 30 |

ปุ่มหลักใช้พื้นสว่างและข้อความเข้ม ปุ่มรองใช้พื้นเข้ม จัด label และไอคอนให้อยู่กึ่งกลางทั้งสองแกน รวมถึง `Back`, `Claim`, `Resend OTP` และ `Done` บนปุ่ม Back แบบวงกลมให้จัดตัวไอคอนกึ่งกลางพื้นที่กดด้วย

- **Default** ใช้พื้นและเส้นขอบตามชนิดปุ่ม
- **Focused** แสดงตำแหน่งที่ลูกศรหรือคีย์บอร์ดกำลังชี้ กรอบไม่เปลี่ยนขนาดหรือทำให้รูปซ้อน
- **Selected / Current** แสดงหมวด หน้าปัจจุบัน หรือรายการที่เลือกไว้ สถานะนี้คงอยู่เมื่อ focus เคลื่อนไปยังการ์ดอื่น
- **Disabled** ใช้กับ action ที่ยังทำไม่ได้ เช่น `Done` ก่อนกรอก OTP ครบ และ `Resend OTP` ระหว่างรอ
- **Loading / Success** ใช้ข้อความสถานะกลาง dialog แล้วปิด dialog เมื่อสำเร็จ Toast ใช้ยืนยันรายการและหายเองหลัง 4 วินาที

## โครงสร้างแต่ละหน้า

| หน้า | ลำดับหลักและพฤติกรรม |
| --- | --- |
| Home TV | Hero → หมวดหมู่ → แอป → รายการทีวีล่าสุด → TV Guide → Upcoming → Reminder List → UCL → League & Tournament → rail คอนเทนต์และ Hot Deals |
| Home Mobile | Redeem hero ก่อนรับสิทธิ์ → ที่เพิ่งรับชมล่าสุด → ฟุตบอลถ่ายทอดสด → League & Tournament → ช่องฟรี → Upcoming → Reminder List → UCL → rail คอนเทนต์และ Hot Deals |
| Sports Main | Sales hero → หมวดกีฬา → LIVE & Upcoming → UCL → League & Tournament → TV Guide (TV เท่านั้น) → Highlight → Rerun → Highlight/Upcoming ของ Bundesliga, NBA และ Thai League 1 → Match Schedule เมื่อเปิด toggle → Hot Deals → ทีม → Related Content → Back to Top บน TV |
| League Detail | ชื่อลีกและ description → LIVE & Upcoming → Highlight → Rerun → Team → Highlight/Rerun ของทีมตัวอย่าง → Moments of the Week → Related Content → League & Tournament |
| Team Detail | ชื่อทีมและ description → LIVE & Upcoming → Highlight → Rerun → Related Content ใช้ LIVE ได้หนึ่งการ์ดต่อทีมและวางไว้ก่อน Upcoming |
| Match Detail | ชื่อแมตช์, ลีก, ช่อง, เวลา/สถานะ และ CTA → LIVE & Upcoming Match → Highlight → Rerun แยกสอง rail ตามชนิดวิดีโอ |

บน Sports Main วาง UEFA Champions League ไว้เป็นการ์ดแรกของ League & Tournament โฟกัสหมวดกีฬาบน TV หรือแตะหมวดบน Mobile เพื่ออัปเดต rail ตามกีฬาที่เลือก เช่น Basketball แสดงลีกและรายการบาสเกตบอล ใช้ mock หลายการ์ดใน rail ข่าวสารแมตช์เพื่อให้ทดลองการเลื่อนแนวนอนได้

## Navigation และ dynamic background

1. **TV เปิดหน้า** ให้เห็น Hero ก่อน Home และ Sports Main แสดง slide แรก ส่วน League/Team Detail โฟกัส `Explore <ชื่อลีกหรือทีม>` ทันที พร้อมเห็น LIVE & Upcoming ด้านล่าง กด OK หรือ Down เข้าการ์ดแรก กด Up จาก rail แรกกลับไป Explore
2. **TV ระหว่าง rail** กดซ้าย/ขวาเลื่อนการ์ด กดขึ้น/ลงเปลี่ยน rail เมื่อกดลงให้เริ่มจากการ์ดแรกของ rail ใหม่ ส่วนหมวดกีฬาคงตัวเลือกที่ active ไว้ รองรับลูกศร, Enter/OK, Escape/Back และ numpad `4/6/8/2` กับ `5` หรือ Numpad Enter
3. **TV focus preview** เมื่อโฟกัสการ์ดให้เปลี่ยนภาพและข้อมูลจากการ์ดนั้น LIVE/Upcoming ใช้ชื่อ → ช่อง → LIVE หรือ countdown พร้อม Premium/ลีก/คุณภาพ → วันเวลา ส่วน Highlight/Rerun ใช้ชื่อ → sport/league/duration/type → คำอธิบายจำลอง ใช้รูปแบบเดียวกันใน Sports Main และหน้า League/Team
4. **UCL special rail** บน TV แสดงเป็นแบนเนอร์มีระยะขอบขณะยังไม่โฟกัส เมื่อโฟกัสจะขยายและเลื่อน rail ถัดไปพ้นจอ ใช้ภาพถ้วยสีเทาต่อเนื่องจาก Hero ถึง rail และแสดงชื่อหรือโลโก้ UCL ขนาดเล็กเหนือชื่อแมตช์ ใน Home ให้ rail League & Tournament ถัดไปหลบจาก viewport จนกดลง ส่วน Mobile ใช้ภาพถ้วยในพื้นที่ rail เท่านั้น โดยเพิ่ม padding แนวตั้งข้างละ 30
5. **Mobile** เลื่อน feed แนวตั้ง ลาก track แนวนอน และแตะเพื่อเปิดรายละเอียด Home/Sports ใช้ header menu แบบ sticky พร้อม underline สำหรับเมนูที่เลือก ส่วน League/Team/Match ใช้ชื่อหน้าและ Back
6. **ย้อนกลับ** จำหน้า, rail, การ์ดและตำแหน่งแนวนอนก่อนเข้า detail TV คืน focus ให้การ์ดต้นทาง Mobile คืนโฟกัสการ์ดต้นทางและตำแหน่ง feed/track รวมถึงจากการ์ด LIVE, Upcoming, UCL และ League & Tournament บน Home ส่วน `Back to Top` ที่ท้าย TV Sports Main ใช้กลับไปยังจุดเริ่มต้นของหน้า

## Match, Preview และ Claim

- **LIVE** จากการ์ดเปิด Player โดยตรง กด Back กลับไปยังการ์ดต้นทาง
- **Upcoming** แสดงเวลาและ `Set Reminder` เคสที่ช่องยังไม่มีรายการให้ดูใช้ `Get Access` เคสที่ช่องกำลังฉายอีกแมตช์แสดง `Watch` และชื่อแมตช์ที่กำลังฉายบนช่องเดียวกัน
- **TV Player** ใช้ภาพ placeholder ให้ผู้ใช้ที่ยังไม่มีแพ็กเกจดู preview 5 วินาที เมื่อหมดเวลาให้โฟกัส `View Packages` บน Player กดปุ่มนี้หรือ `Get Access` จาก Match Detail เพื่อเปิดหน้าเลือกข้อเสนอ ตัวเลือกจำลองมี Redeem ฟรี, สมัครแพ็กเกจ และดูโฆษณา Redeem ที่สำเร็จจะกลับเข้า player แบบปลดล็อก
- **TV Redeem** ใช้ flow เดียวกันจาก Hero, Hot Deals และ Player ผ่านหน้าข้อเสนอ → OTP → Loading → Toast ใส่ตัวเลข 4 หลักใดก็ได้เพื่อทดสอบ เมื่อกรอกครบย้าย focus ไป `Done` เมื่อกดยืนยันจะแสดง Loading ประมาณ 1.8 วินาที
- **Mobile Redeem** จาก Hero หรือ Hot Deals เปิด bottom sheet เงื่อนไขแบบเดียวกับ TV กด Redeem เพื่อไปหน้า OTP เต็มจอ ใช้ช่องขีดใต้ 4 หลักร่วมกับ Player กด Back กลับมาที่เงื่อนไข เมื่อยืนยันสำเร็จจะแสดง Toast
- **Mobile Player** ใช้เฟรมแนวนอน 812 × 375 ทั้ง Preview และหลังปลดล็อก ด้านบนมี Back, ช่อง, ชื่อรายการและเวลาอยู่ซ้าย และ Switch Channels อยู่ขวา ด้านล่างเรียงข้อความ Preview กับปุ่ม View Packages → timeline → แถวไอคอน ชื่อรายการ 18 px เวลา 12 px และปุ่มวงกลม 34 × 34 ภาพวิดีโอและไอคอนรองบางตัวเป็น placeholder
- **Preview บน TV และ Mobile** LIVE ใบแรกนับถอยหลัง 5 วินาที LIVE ใบที่สองแสดงเวลาที่ดูฟรีได้และชื่อ Sponsor โดยจำลองช่วง Sponsor 15 วินาที แล้วต่อด้วย countdown 5 วินาที เมื่อครบเวลายังคงอยู่ใน Player และโฟกัส View Packages LIVE Player แสดง tooltip Redeem offers to watch content พร้อมไอคอนเป็นเวลา 3 วินาทีเมื่อเปิด Upcoming แบบ Watch เปิดแมตช์ที่กำลังฉายในช่องเดียวกัน ส่วน Get Access เปิดหน้าเลือกข้อเสนอทันที
- **Mobile Player access** กด View Packages เพื่อเปิด bottom sheet แนวตั้ง มีแพ็กเกจฟรี, UCL Pass และตัวเลือกดูโฆษณา เลือกแพ็กเกจฟรีแล้วใช้ปุ่ม Redeem เพื่อเข้า OTP ส่วน View more packages เปิด Mobile Package List และ Back กลับมาที่ข้อเสนอได้
- **Mobile Player OTP** ใช้หน้าแนวตั้ง ช่องตัวเลข 4 หลักแบบขีดใต้ รองรับแป้นพิมพ์ตัวเลข Done เปิดใช้เมื่อกรอกครบ และ Request OTP เปิดใช้เมื่อหมดเวลารอ หลังสำเร็จกลับไป Player แนวนอน
- **ผลหลัง Redeem** ซ่อน offer ใน Hero และ Hot Deals จนกด `Reset flow` สถานะทั้งหมดใช้ข้อมูล mock ภายใน prototype

| ส่วนของ flow | ขนาดและการจัดวาง |
| --- | --- |
| TV Redeem dialog | กว้าง 924, padding 40, radius 16 มีพื้นที่ภาพแพ็กเกจ 220 × 220 |
| TV OTP dialog | กว้าง 965, padding 36 × 60, radius 16, keypad กว้าง 400, ปุ่มด้านล่างสูง 88 |
| TV Loading dialog | กว้าง 865, radius 16, spinner 64 × 64 อยู่กึ่งกลางเหนือข้อความ |
| TV Player access | ปุ่ม Back วงกลม 88, การ์ดตัวเลือกสูงอย่างน้อย 112, ปุ่ม Continue สูง 88 |
| Mobile Toast | Claim บน Home/Sports ใช้ข้อความ 12 px, ห่างขอบซ้าย/ขวา 16 และขอบล่าง 92 ส่วน Player ใช้หัว 13 px และข้อความ 12 px ชิดขวาล่าง 18 |

## TV Sports Main และ Hot Deals

- **Sports Main A / B / C** ใช้ A สำหรับ Banner first ซึ่งเป็นค่าเริ่มต้นบน TV และ Mobile, B สำหรับ LIVE first และ C สำหรับ Category first ที่กดขึ้นเพื่อเปิด Banner ทั้ง A และ C เรียงหมวดกีฬา → LIVE & Upcoming → UEFA → League & Tournament → TV Guide และกรองแมตช์ใน LIVE & Upcoming ตามหมวดที่โฟกัส หากไม่มีแมตช์จะซ่อน rail
- **โฆษณาใน B** แทรกระหว่างเลื่อนการ์ด LIVE ครั้งเดียวต่อการเข้าหน้า โดย rail ยังอยู่ใต้แบนเนอร์ กลับจาก Subscribe ไปการ์ดถัดไป และกลับจาก Match Detail ไปการ์ดเดิมพร้อมจำสถานะการแสดงโฆษณา
- **Settings** รวม Match Schedule และ League LIVE ทั้ง TV และ Mobile มี Bundesliga LIVE & Upcoming ก่อน Bundesliga Highlights และสวิตช์ League LIVE เปิดป้ายบน UEFA Champions League, Bundesliga และ NBA
- **Hot Deals → See All บน TV และ Mobile** ใช้ตัวสลับ Package / Offer / Points และเริ่มที่ Package พื้นที่รายการเว้นว่างสำหรับ wireframe

## จุดตรวจเมื่อนำไปใช้ซ้ำ

- ตรวจที่ 1920 × 1080 และ 375 × 812 โดยให้ขนาดรูป หัว rail และระยะขอบตรงกับชนิดคอนเทนต์
- ลองใช้ชื่อยาวทั้งไทยและอังกฤษในปุ่ม ชื่อแมตช์ และชื่อทีม ตรวจการตัดบรรทัดและกึ่งกลางของไอคอนกับ label
- ทดลอง Hero → การ์ดแรก → rail ถัดไป → Detail → Back โดยใช้รีโมตจำลองบน TV และการแตะบน Mobile
- ทดลอง LIVE, Upcoming ที่ใกล้เริ่ม, Upcoming ที่มีรายการฉายอยู่บนช่องเดียวกัน, OTP และการคืนสถานะหลัง `Reset flow`

อ้างอิงโครงสร้างจาก [TV Home](src/TvHome.jsx), [Sports และ detail rails](src/SportsMain.jsx), [Match Detail](src/MatchDetail.jsx), [Player Preview](src/LivePreviewPlayer.jsx) และ [Mobile](src/MobileHome.jsx) ขนาดและรูปแบบอยู่ใน [TV Home CSS](src/tv-home.css), [Sports CSS](src/sports-main.css), [League CSS](src/league-detail.css), [Match CSS](src/match-detail.css) [Mobile CSS](src/mobile-home.css) และ [Player CSS](src/live-preview-player.css)
