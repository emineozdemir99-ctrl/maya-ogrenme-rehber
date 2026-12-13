import { checkAnswer } from './week4.js'
import { assertDb } from './supabase.js'

const items = [
  ["Isınma","12 ÷ (1/2) = ?","","Bir bütünde kaç yarım var?","12 bütündeki yarımları saymak için 12 ile 2’yi çarp."],
  ["Isınma","(3/4) ÷ 3 = ?","","Üç çeyreği üç kişiye paylaştır.","3/4 ile 1/3’ü çarp ve sadeleştir."],
  ["Isınma","6 ÷ (2/3) = ?","","6 bütünü üçte birler hâlinde düşün.","18 tane üçte biri ikişerli grupla."],
  ["Isınma","(4/5) ÷ (2/5) = ?","","Her iki miktar da beşte birlerden oluşuyor.","4 parça içinde kaç ikili grup bulunur?"],
  ["Isınma","1 tam 1/2 ÷ (3/4) = ?","","Tam sayılı kesri bileşik kesre dönüştür.","3/2 ile 4/3’ü çarp."],
  ["Meyve suyu","Bir sürahide 3 litre meyve suyu bulunmaktadır. Meyve suyunun tamamı, her biri 1/4 litre meyve suyu alan bardaklara doldurulacaktır. Bunun için kaç bardağa ihtiyaç vardır?","bardak","Bir litre kaç çeyrek litredir?","3 litreyi bir bardağın aldığı 1/4 litreye böl."],
  ["Çikolata paylaşımı","Bir çikolatanın 3/5’i dört arkadaş arasında eşit olarak paylaştırılıyor. Her bir arkadaş çikolatanın tamamının kaçta kaçını alır?","","Dört kişi çikolatanın hangi kısmını paylaşıyor?","3/5’i dörde bölmek için 1/4 ile çarp."],
  ["Kurabiye yapımı","Ayşe Hanım’ın mutfağında 2 tam 1/2 kg un bulunmaktadır. Bir tepsi kurabiye yapmak için 5/8 kg un kullanmaktadır. Ayşe Hanım elindeki unun tamamıyla kaç tepsi kurabiye yapabilir?","tepsi","Un miktarını bileşik kesre çevir.","5/2 kg içinde kaç tane 5/8 kg olduğunu bul."],
  ["Su deposu","Bir depoda 24 litre su bulunmaktadır. Depodaki suyun 3/8’i bahçeyi sulamak için kullanılmıştır. Kalan su, her biri 3/4 litre su alan şişelere doldurulacaktır. Kaç şişe tamamen doldurulabilir?","şişe","Suyun kaçta kaçı kaldı?","24’ün 5/8’ini bul ve 3/4’e böl."],
  ["Kitap okuma","Mustafa, bir kitabın ilk gün 1/4’ünü, ikinci gün ise kitabın tamamının 3/8’ini okumuştur. Geriye kalan kısmı üç günde eşit miktarda okuyarak bitirmiştir. Mustafa son üç günün her birinde kitabın tamamının kaçta kaçını okumuştur?","","İlk iki gün okunan kısımları ortak paydada topla.","Toplamı 1’den çıkar ve kalanı 3’e böl."],
  ["Pastane","Bir pastanede sabah 5 tam 1/2 kg çikolata bulunmaktadır. Bu çikolatanın 1 tam 3/4 kilogramı pasta yapımında kullanılmıştır. Kalan çikolatanın tamamıyla, her biri için 3/8 kg çikolata kullanılan tatlılar hazırlanmıştır. Kaç tane tatlı hazırlanmıştır?","tatlı|tane tatlı|tane","Önce kullanılan miktarı çıkar.","22/4 ile 7/4’ün farkını 3/8’e böl."],
  ["Kırtasiye","Bir kırtasiyeci, elindeki 60 kalemin 2/5’ini sabah, kalan kalemlerin 1/3’ünü ise öğleden sonra satmıştır. Satılmayan kalemleri altışarlı paketlere ayırmıştır. Kaç paket oluşturmuştur?","paket","İkinci satışta hangi kalemleri bütün kabul edersin?","60’ın 3/5’ini bul. Bunun 2/3’ünü alıp 6’ya böl."],
  ["Zeytinyağı üreticisi","Bir üretici, elindeki 36 litre zeytinyağının 1/3’ünü büyük tenekelere ayırmıştır. Kalan zeytinyağının 1/4’ünü ailesi için ayırmış, geri kalanını ise 3/4 litrelik şişelere doldurmuştur. Üretici kaç şişe zeytinyağı hazırlamıştır?","şişe","Aile payını tenekelere ayrılan yağı çıkardıktan sonra hesapla.","36’nın 2/3’ünün 3/4’ünü bul. Bu miktarı bir şişenin hacmine böl."],
  ["Okul kermesi","Bir okul kermesinde hazırlanan kurabiyelerin sabah 2/5’i, öğleden sonra ise kalan kurabiyelerin 3/4’ü satılmıştır. Günün sonunda 18 kurabiye kaldığına göre başlangıçta kaç kurabiye hazırlanmıştır?","kurabiye","Geriye doğru düşün. 18, öğleden önce kalanların hangi kesri?","18’i 1/4’e böl. Bulduğun sayı başlangıcın 3/5’idir."],
  ["İki farklı paketleme","Bir kuru yemişçi elindeki bademlerin tamamını 3/4 kilogramlık paketlere koyduğunda 16 paket elde etmektedir. Bademlerin 1/3’ünü sattıktan sonra kalan bademleri 2/5 kilogramlık paketlere ayırmaya karar vermiştir. Son durumda kaç paket badem elde eder?","paket","Önce 16 paketteki toplam kütleyi hesapla.","Toplamın 2/3’ü kalır. Kalan kütleyi 2/5’e böl."]
]
function label(i) {
  const [title,prompt] = items[i]
  return '5. hafta · ' + (i < 5 ? 'Isınma '+(i+1)+'/5' : 'Soru '+(i-4)+'/10 — '+title) + '\n\n' + prompt
}

export function loadWeek5Key(value = process.env.MAYA_WEEK5_KEY) {
  const key = JSON.parse(value || '[]')
  if (!Array.isArray(key) || key.length !== items.length ||
    !key.every(row => Array.isArray(row) && row.length === 3 && Number.isSafeInteger(row[0]) &&
      Number.isSafeInteger(row[1]) && row[1]>0 && typeof row[2]==='string' && row[2].trim())) {
    throw new Error('5. hafta ayarları eksik.')
  }
  return key
}

export function nextWeek5Turn(previous, content, key) {
  const done = '5. haftanın 5 ısınma sorusunu ve 10 problemini tamamladın. Hangi çözüm stratejisi işine yaradı?'
  if (!previous) return { reply: label(0), next: label(0), verdict: 'not_attempt', support: 0 }
  const active = previous.next_problem || previous.evaluated_problem
  const i = items.findIndex((_,j)=>label(j)===active)
  if (i<0) throw new Error('5. hafta sorusu bulunamadı.')
  if (i===items.length-1 && !previous.next_problem && (previous.verdict==='correct' || previous.support_level===3))
    return { reply: done, finished: true }
  const used = previous.next_problem ? 0 : previous.support_level
  const [num,den,solution] = key[i]
  const verdict = checkAnswer(content, {unit:items[i][2],answer:[num,den]})
  const reveal = used>=2 && /^çözümü göster[.!]?$/iu.test(content.trim())
  if (verdict==='correct' || reveal) {
    const next = i+1<items.length ? label(i+1) : null
    const reply = (reveal ? solution : 'Doğru!') + (i===4?' Isınma tamamlandı.':'') + '\n\n' + (next || done)
    return {reply,active,next,verdict:reveal?'partial':verdict,support:reveal?3:used}
  }
  const support = Math.min(2,used+1)
  const offer = support===2 ? '\n\nTakılırsan “Çözümü göster” düğmesini kullanabilirsin.' : ''
  return {reply:items[i][2+support]+offer+'\n\n'+active,active,verdict,support}
}

export async function runWeek5(db, user, conversationId, content, key) {
  const previous = assertDb(await db.from('maya_adaptive_events')
    .select('next_problem,evaluated_problem,support_level,verdict')
    .eq('student_id', user.id).eq('conversation_id', conversationId).eq('experimental_week', 5)
    .order('id', { ascending: false }).limit(1).maybeSingle())
  const turn = nextWeek5Turn(previous, content, key)
  const message = assertDb(await db.from('messages').insert({
    conversation_id: conversationId, role: 'assistant', content: turn.reply
  }).select('id, role, content, created_at').single())
  if (!turn.finished) assertDb(await db.from('maya_adaptive_events').insert({
    student_id: user.id, conversation_id: conversationId, assistant_message_id: message.id,
    experimental_week: 5, student_response: content, assistant_reply: turn.reply,
    evaluated_problem: turn.active ?? null, next_problem: turn.next ?? null,
    verdict: turn.verdict, support_level: turn.support
  }))
  return message
}
