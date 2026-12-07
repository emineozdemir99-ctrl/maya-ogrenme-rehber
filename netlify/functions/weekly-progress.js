import { requireAuth } from './_lib/auth.js'
import { assertDb, getSupabase } from './_lib/supabase.js'
import { errorResponse, json } from './_lib/http.js'
const titles={3:'Kesirlerle Toplama ve Çıkarma',4:'Kesirlerle Çarpma ve Bölme',5:'Kesirlerle Bölme ve Dört İşlem',6:'Ondalık Gösterimlerle Toplama ve Çıkarma',7:'Ondalık Gösterimlerle Çarpma ve Bölme',8:'Çok Adımlı Ondalık Problemler',9:'Yüzde Problemleri',10:'Karma Problemler'}
export async function handler(event) {
 if(event.httpMethod!=='GET') return json(405,{error:'Yöntem desteklenmiyor.'})
 try {
  const user=await requireAuth(event,'student')
  const id=Number(process.env.MAYA_EXPERIMENTAL_WEEK || '3')
  if(!titles[id]) throw new Error('Geçersiz uygulama haftası.')
  return json(200,{week:{id,title:titles[id],learning_outcome:'MAT.6.1.7'},configured:true,adaptive:true})
 } catch(error){return errorResponse(error)}
}
