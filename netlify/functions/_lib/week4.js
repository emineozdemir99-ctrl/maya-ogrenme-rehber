import { questions } from './week4-questions.js'
import { explainWeek4Solution } from './week4-solutions.js'
import { warmups, warmupText } from './week4-warmup.js'
import { assertDb } from './supabase.js'

export function loadWeek4Key(value = process.env.MAYA_WEEK4_KEY) {
  let key
  try {
    key = JSON.parse(value)
  } catch {
    throw new Error('MAYA_WEEK4_KEY eksik veya geçersiz.')
  }
  const validEntry = entry => entry && Array.isArray(entry.answer) && entry.answer.length === 2
    && entry.answer.every(Number.isSafeInteger) && entry.answer[1] > 0
    && Array.isArray(entry.hints) && entry.hints.length === 2
    && entry.hints.every(hint => typeof hint === 'string' && hint.trim())
  if (!Array.isArray(key) || key.length !== questions.length || !key.every(validEntry)) {
    throw new Error('MAYA_WEEK4_KEY on soru için cevap ve iki ipucu içermeli.')
  }
  return key
}

export function checkAnswer(content, question) {
  let value = content.trim().replace(/^cevap(?:ım)?\s*[:=]?\s*/iu, '').replace(/[.!]$/, '').trim()
  if (question.unit) value = value.replace(new RegExp(`\\s*(?:${question.unit})$`, 'iu'), '')
  const mixed = /^(\d+)\s+(?:tam\s+)?(\d+)\s*\/\s*(\d+)$/iu.exec(value)
  const fraction = /^(\d+)\s*\/\s*(\d+)$/.exec(value)
  const decimal = /^(%\s*)?(\d+)(?:[.,](\d+))?(\s*%)?$/.exec(value)
  let numerator
  let denominator
  if (mixed) {
    denominator = BigInt(mixed[3])
    numerator = BigInt(mixed[1]) * denominator + BigInt(mixed[2])
  } else if (fraction) {
    numerator = BigInt(fraction[1])
    denominator = BigInt(fraction[2])
  } else if (decimal && !(decimal[1] && decimal[4]) && (!(decimal[1] || decimal[4]) || !question.unit)) {
    const digits = decimal[3] || ''
    numerator = BigInt(decimal[2] + digits)
    denominator = 10n ** BigInt(digits.length) * (decimal[1] || decimal[4] ? 100n : 1n)
  }
  if (!denominator) return 'not_attempt'
  const [n, d] = question.answer.map(BigInt)
  return numerator * d === n * denominator ? 'correct' : 'incorrect'
}

const questionText = index => {
  const { title, prompt } = questions[index]
  return `4. hafta · Soru ${index + 1}/${questions.length} — ${title}\n\n${prompt}`
}

export function nextWeek4Turn(previous, content, key) {
  const finishedQuestion = previous?.verdict === 'correct' || (previous?.verdict === 'partial' && previous.support_level === 3)
  if (finishedQuestion && !previous.next_problem && previous.evaluated_problem === questionText(questions.length - 1)) {
    return { reply: '4. haftanın 10 sorusunu tamamladın. Hangi çözüm stratejisi işine yaradı?', finished: true }
  }
  const active = previous?.next_problem || previous?.evaluated_problem
  if (!active) return { reply: warmupText(0), next: warmupText(0), verdict: 'not_attempt', support: 0 }
  const warmup = warmups.findIndex((_, i) => warmupText(i) === active)
  if (warmup >= 0) {
    const question = warmups[warmup]
    const used = previous.next_problem ? 0 : previous.support_level
    const verdict = checkAnswer(content, question)
    const solution = used >= 2 && /^çözümü göster[.!]?$/iu.test(content.trim())
    if (verdict === 'correct' || solution) {
      const more = warmup + 1 < warmups.length
      const next = more ? warmupText(warmup + 1) : questionText(0)
      const feedback = solution ? question.solution : 'Doğru!'
      return { reply: `${feedback}${more ? '' : ' Isınma tamamlandı.'}\n\n${next}`,
        active, next, verdict: solution ? 'partial' : verdict, support: solution ? 3 : used }
    }
    const support = Math.min(2, used + 1)
    const offer = support === 2 ? '\n\nTakılırsan “Çözümü göster” düğmesini kullanabilirsin.' : ''
    return { reply: `${question.hints[support - 1]}${offer}\n\n${active}`, active, verdict, support }
  }
  const index = questions.findIndex((_, i) => questionText(i) === active)
  if (index < 0) return { reply: questionText(0), next: questionText(0), verdict: 'not_attempt', support: 0 }
  const question = { ...questions[index], ...key[index] }
  const verdict = checkAnswer(content, question)
  const used = previous.next_problem ? 0 : previous.support_level
  const requestedSolution = used >= 2 && /^çözümü göster[.!]?$/iu.test(content.trim())
  if (requestedSolution) {
    const next = index + 1 < questions.length ? questionText(index + 1) : null
    const reply = explainWeek4Solution(index, question) + '\n\n'
      + (next || '4. haftanın 10 sorusunu tamamladın. Hangi çözüm stratejisi işine yaradı?')
    return { reply, next, active, verdict: 'partial', support: 3 }
  }
  if (verdict === 'correct') {
    const next = index + 1 < questions.length ? questionText(index + 1) : null
    const reply = next ? `Doğru!\n\n${next}` : 'Doğru! 4. haftanın 10 sorusunu tamamladın. Hangi çözüm stratejisi işine yaradı?'
    return { reply, next, active, verdict, support: used }
  }
  const support = Math.min(2, used + 1)
  const offer = support === 2 ? '\n\nTakılırsan “Çözümü göster” düğmesini kullanabilirsin.' : ''
  return { reply: `${question.hints[support - 1]}${offer}\n\n${active}`, active, verdict, support }
}

export async function runWeek4(db, user, conversationId, content, key) {
  const previous = assertDb(await db.from('maya_adaptive_events')
    .select('next_problem,evaluated_problem,support_level,verdict')
    .eq('student_id', user.id).eq('conversation_id', conversationId).eq('experimental_week', 4)
    .order('id', { ascending: false }).limit(1).maybeSingle())
  const turn = nextWeek4Turn(previous, content, key)
  const message = assertDb(await db.from('messages').insert({
    conversation_id: conversationId, role: 'assistant', content: turn.reply
  }).select('id, role, content, created_at').single())
  if (!turn.finished) assertDb(await db.from('maya_adaptive_events').insert({
    student_id: user.id, conversation_id: conversationId, assistant_message_id: message.id,
    experimental_week: 4, student_response: content, assistant_reply: turn.reply,
    evaluated_problem: turn.active ?? null, next_problem: turn.next ?? null,
    verdict: turn.verdict, support_level: turn.support
  }))
  return message
}
