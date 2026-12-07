const explanations = [
  '240 kitap bütünün tamamı. Bütünü beş eş parçaya ayırmak için 240 ÷ 5 yaparız. Köy okullarına bu parçalardan ikisi gideceği için bir parçadaki kitap sayısını 2 ile çarparız.',
  '3/4 litre boyayı altı eş kaba paylaştırıyoruz. Bu yüzden 3/4 ÷ 6 yaparız. 6’ya bölmek, 1/6 ile çarpmaktır. (3 × 1)/(4 × 6) kesrini sadeleştiririz.',
  'Şenliğin tamamını beş eş parçaya ayır. 6. sınıfların alanı bunlardan üçünü kaplıyor. Robot sergisi bu üç parçanın ikisini aldığı için işlemi 3/5 × 2/3 olarak yazarız.',
  'Kaç tepsi çıkacağını bulmak için toplam unda kaç tane 7/8 kg olduğunu sayarız. 3 tam 1/2 kg, 28/8 kg eder. Bir tepsi için yedi tane 1/8 kg gerektiğinden 28’i 7’ye böleriz.',
  'Önce 18 × 2/3 ile kolilere ayrılan 12 kg fasulyeyi buluruz. Her koli 3/4 kg aldığı için 12 ÷ 3/4 yaparız. Bu işlem 12 × 4/3 ile aynıdır.',
  'Üç eş bölümün kütlesi 3/5 kg ise bir bölümün kütlesi 3/5 ÷ 3 = 1/5 kg olur. Bir paket de 1/5 kg aldığı için her eş bölüm bir paketi doldurur. Bütün modeldeki eş bölümleri sayarız.',
  'Kil miktarını bileşik kesirle 9/4 kg olarak yazarız. Bunun 2/3’ü için 9/4 × 2/3 yaparız. Payları ve paydaları çarptıktan sonra kesri sadeleştiririz.',
  'Toplam suyu 7/3 litre olarak yazarız. Her saksı 1/3 litre aldığına göre suyun içinde kaç tane 1/3 litre olduğunu bulmak için 7/3 ÷ 1/3 yaparız.',
  'Önce röportajlara ayrılan süreyi buluruz. 3/4 × 2/3 = 1/2 saat. Sonra bu sürede kaç tane 1/12 saat olduğunu bulmak için 1/2 ÷ 1/12 yaparız.',
  'A standında 3/2 ÷ 1/8 = 12 bardak dolar. B standında 3/2 ÷ 3/16 = 8 bardak dolar. A’nın kaç bardak fazla doldurduğunu bulmak için B’nin bardak sayısını A’nınkinden çıkarırız.',
]

export function explainWeek4Solution(index, { answer, unit }) {
  const [numerator, denominator] = answer
  const result = denominator === 1 ? numerator : `${numerator}/${denominator}`
  const label = unit.split('|')[0]
  return `Çözüm\n${explanations[index]}\n\nSonuç ${result}${label ? ' ' + label : ''}.`
}
