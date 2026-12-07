export const warmups = [
  { expression: '20 × 4/5', answer: [16, 1], hints: ['20’nin beşte biri kaç eder?', '20’yi 5’e böl ve bulduğun sonucu 4 ile çarp.'], solution: '20 ÷ 5 = 4. Dört eş parçayı almak için 4 × 4 = 16 yaparız.' },
  { expression: '2/3 × 3/4', answer: [1, 2], hints: ['Payları kendi arasında, paydaları kendi arasında çarp.', 'Bulduğun 6/12 kesrini 6 ile sadeleştir.'], solution: '(2 × 3)/(3 × 4) = 6/12. Payı ve paydayı 6’ya bölünce 1/2 elde ederiz.' },
  { expression: '2 ÷ 1/2', answer: [4, 1], hints: ['Bir bütün içinde kaç yarım var?', 'İki bütünün her birinde ikişer yarım var.'], solution: 'Bir bütünde 2 yarım vardır. İki bütünde 2 × 2 = 4 yarım vardır.' },
  { expression: '3/4 ÷ 3', answer: [1, 4], hints: ['Üç tane 1/4’ü üç eş gruba paylaştır.', 'Her gruba bir tane 1/4 düşer.'], solution: '3/4, üç tane 1/4 demektir. Bunları üç eş gruba ayırdığımızda her grupta 1/4 kalır.' },
  { expression: '3/4 ÷ 1/8', answer: [6, 1], hints: ['3/4’ü paydası 8 olan denk bir kesirle yaz.', 'Paydalar eşitse kaç tane 1/8 olduğunu paydan okuyabilirsin.'], solution: '3/4 = 6/8. Bu kesirde altı tane 1/8 olduğu için bölüm 6’dır.' },
]

export const warmupText = index => `4. hafta · Isınma ${index + 1}/${warmups.length}\n\n${warmups[index].expression} = ?`
