import { week6PartMap, week6PartCounts } from './_lib/week6.js'
import { requireAuth } from './_lib/auth.js'
import { assertDb, getSupabase } from './_lib/supabase.js'
import { errorResponse, json } from './_lib/http.js'

export async function handler(event) {
  if (event.httpMethod !== 'GET') return json(405, { error: 'Yöntem desteklenmiyor.' })
  try {
    await requireAuth(event, 'teacher')
    const db = getSupabase()
    const id=Number(process.env.MAYA_EXPERIMENTAL_WEEK || '3')
    const titles={3:'Kesirlerle Toplama ve Çıkarma',4:'Kesirlerle Çarpma ve Bölme',5:'Kesirlerle Bölme ve Dört İşlem',6:'Ondalık Gösterimlerle Toplama ve Çıkarma',7:'Ondalık Gösterimlerle Çarpma ve Bölme',8:'Çok Adımlı Ondalık Problemler',9:'Yüzde Problemleri',10:'Karma Problemler'}
    if(!titles[id]) throw new Error('Geçersiz hafta.')
    const students=assertDb(await db.from('students').select('id,student_no,class_name').order('student_no'))
    const events=[]
    for(let offset=0;;offset+=500){
      const page=assertDb(await db.from('maya_adaptive_events').select('student_id,verdict,support_level,next_problem,evaluated_problem').eq('experimental_week',id).order('id').range(offset,offset+499))
      events.push(...page)
      if(page.length<500) break
    }
    const mainEvents = [4,5,6].includes(id) ? events.filter(e => !e.evaluated_problem?.startsWith(`${id}. hafta · Isınma `)) : events
    const rows=students.map(s=>{
      const a=mainEvents.filter(e=>e.student_id===s.id)
      if(id===6){
        const grouped=new Map()
        for(const e of a){
          const part=week6PartMap[e.evaluated_problem]
          if(!part||part.q<=5) continue
          const k=part.q
          if(!grouped.has(k)) grouped.set(k,new Map())
          if(e.verdict==='correct'||(e.verdict==='partial'&&e.support_level===3)){
            const done=grouped.get(k)
            // Keep first successful completion of each part across repeated conversations.
            if(!done.has(part.part)) done.set(part.part,e)
          }
        }
        const complete=[...grouped].filter(([q,parts])=>parts.size===week6PartCounts[q])
        const solutions=complete.filter(([,parts])=>[...parts.values()].some(e=>e.support_level===3)).length
        const independent=complete.filter(([,parts])=>[...parts.values()].every(e=>e.verdict==='correct'&&e.support_level===0)).length
        return {student_no:s.student_no,class_name:s.class_name,completed:complete.length,solutions_used:solutions,attempts:a.filter(e=>e.verdict!=='not_attempt'&&e.support_level!==3).length,hints_used:a.filter(e=>e.evaluated_problem&&!e.next_problem&&e.support_level>0&&e.support_level!==3).length,independent_successes:independent}
      }
      const solutions = [4,5,6].includes(id) ? a.filter(e => e.verdict === 'partial' && e.support_level === 3).length : 0
      return {student_no:s.student_no,class_name:s.class_name,completed:a.filter(e=>e.verdict==='correct').length+solutions,solutions_used:solutions,attempts:a.filter(e=>e.verdict!=='not_attempt').length-solutions,hints_used:a.filter(e=>e.evaluated_problem&&!e.next_problem&&e.support_level>0&&!([4,5,6].includes(id)&&e.support_level===3)).length,independent_successes:a.filter(e=>e.verdict==='correct'&&e.support_level===0).length}
    })
    return json(200,{week:{id,title:titles[id],learning_outcome:'MAT.6.1.7',is_open:true},configured:true,students:rows})
  } catch(error){return errorResponse(error)}
}
